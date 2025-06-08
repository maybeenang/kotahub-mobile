import React, {useState, useEffect, useRef, useCallback} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  FlatList,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import COLORS from '../../constants/colors'; // Pastikan path ini benar

// --- Interface untuk struktur data dari Nominatim (disederhanakan) ---
interface NominatimAddress {
  country?: string;
  country_code?: string;
  state?: string; // Biasanya Provinsi di Indonesia
  county?: string; // Biasanya Kota/Kabupaten di Indonesia
  city?: string; // Bisa Kota, kadang sama dengan state atau county
  suburb?: string; // Bisa Kecamatan atau bahkan Kelurahan
  city_district?: string; // Seringkali Kecamatan
  village?: string; // Biasanya Kelurahan/Desa
  hamlet?: string; // Biasanya Dusun atau bagian dari Desa/Kelurahan
  quarter?: string; // Bagian dari Kelurahan/Desa
  road?: string;
  postcode?: string;
  municipality?: string;
  [key: string]: any;
}

interface NominatimResult {
  place_id: number; // ID internal Nominatim
  osm_id: number; // ID objek di OpenStreetMap
  osm_type: string;
  licence: string;
  lat: string;
  lon: string;
  display_name: string; // Alamat lengkap dalam satu string
  address: NominatimAddress;
  boundingbox: [string, string, string, string];
  // Properti lain mungkin ada
}

// Interface for the formatted address returned by getDetailAddressNominatim
interface FormattedAddress {
  country?: string;
  countrycode?: string;
  state?: string;
  county?: string;
  city?: string;
  district?: string;
  subdistrict?: string;
  zip?: string;
  rawNominatimAddress: NominatimAddress | null;
  lat?: string;
  lon?: string;
  displayName?: string;
}

// --- Fungsi untuk memproses dan menstandardisasi data alamat dari Nominatim ---
function getDetailAddressNominatim(
  details: NominatimResult | null,
): FormattedAddress {
  // Inisialisasi dengan nilai default
  const defaultAddress: FormattedAddress = {
    country: undefined,
    countrycode: undefined,
    state: undefined, // Akan diisi sebagai Provinsi
    county: undefined, // Untuk kompatibilitas struktur AS lama (tidak utama untuk ID)
    city: undefined, // Akan diisi sebagai Kota/Kabupaten untuk ID
    district: undefined, // Akan diisi sebagai Kecamatan untuk ID
    subdistrict: undefined, // Akan diisi sebagai Kelurahan/Desa untuk ID
    zip: undefined,
    // Informasi tambahan dari Nominatim
    rawNominatimAddress: null,
    lat: undefined,
    lon: undefined,
    displayName: undefined,
  };

  if (!details || !details.address) {
    return defaultAddress;
  }

  const addr = details.address;
  let output = {...defaultAddress}; // Salin default

  output.country = addr.country;
  output.countrycode = addr.country_code
    ? addr.country_code.toUpperCase()
    : undefined;
  output.zip = addr.postcode;
  output.lat = details.lat;
  output.lon = details.lon;
  output.displayName = details.display_name;
  output.rawNominatimAddress = addr;

  // Pemetaan spesifik negara
  if (output.countrycode === 'ID') {
    output.state = addr.state; // Provinsi

    // Kota/Kabupaten (Preferensi: county, lalu city)
    output.city = addr.county || addr.city;
    // Kasus di mana 'city' mungkin nama provinsi (mis. "DKI Jakarta") dan 'county' lebih spesifik
    if (output.city === addr.state && addr.county) {
      output.city = addr.county;
    } else if (!addr.county && addr.city) {
      output.city = addr.city;
    }

    // Kecamatan (Preferensi: city_district, lalu suburb)
    // 'suburb' bisa sangat bervariasi; kadang Kecamatan, kadang Kelurahan.
    output.district = addr.city_district || addr.suburb;
    // Jika city_district tidak ada, dan suburb bukan nama desa/kelurahan yang sama
    if (
      !addr.city_district &&
      addr.suburb &&
      addr.suburb !== addr.village &&
      addr.suburb !== addr.hamlet
    ) {
      output.district = addr.suburb;
    }

    // Kelurahan/Desa (Preferensi: village, hamlet, quarter)
    output.subdistrict = addr.village || addr.hamlet || addr.quarter;
    // Jika Kecamatan diambil dari city_district, dan suburb berbeda & belum terpakai,
    // suburb bisa jadi Kelurahan.
    if (
      addr.city_district &&
      addr.suburb &&
      output.district === addr.city_district
    ) {
      if (
        output.subdistrict !== addr.suburb &&
        addr.village !== addr.suburb &&
        addr.hamlet !== addr.suburb &&
        addr.quarter !== addr.suburb
      ) {
        output.subdistrict = addr.suburb;
      }
    }
    // Jika kecamatan diambil dari suburb A, dan ada village/hamlet B (yang sudah jadi subdistrict),
    // dan ada quarter C, maka subdistrict tetap B.
    // Jika tidak ada village/hamlet, maka subdistrict = quarter.
    // Jika kecamatan dari suburb, dan tidak ada village/hamlet/quarter, maka subdistrict bisa jadi bagian dari display_name yang lebih kecil.
    // Ini adalah bagian yang paling sulit untuk dipetakan secara konsisten dari Nominatim.
  } else if (output.countrycode === 'US') {
    // Pemetaan untuk US sesuai struktur output asli
    output.state = addr.state;
    output.county = addr.county; // 'county' di struktur output AS
    output.city = addr.city || addr.town; // 'city' di struktur output AS (dari locality Google)
    output.district = addr.suburb; // 'district' di struktur output AS (dari sublocality Google)
    output.subdistrict = undefined; // Tidak ada 'subdistrict' spesifik untuk AS di struktur output asli
  } else {
    // Fallback umum untuk negara lain
    output.state = addr.state;
    output.city = addr.city || addr.town || addr.county;
    output.district = addr.suburb;
  }

  return output;
}

// --- Interface Prop untuk Komponen NominatimPlacesInput ---
interface NominatimPlacesInputProps {
  value?: string;
  placeholder?: string;
  onPlaceSelect?: (
    data: {
      // Bagian 'data' yang disederhanakan
      description: string;
      place_id?: number | string; // Menggunakan osm_id atau place_id dari Nominatim
      [key: string]: any;
    },
    details: {
      // Bagian 'details' termasuk alamat terformat kita
      formatted_address: string; // Dari display_name Nominatim
      geometry?: {location: {lat: number; lng: number}};
      // address_components?: any; // Bisa diisi jika ada kebutuhan spesifik,
      // namun akan berbeda dari Google.
      formattedAddress: FormattedAddress; // Struktur alamat utama kita
      rawNominatimResult: NominatimResult | null; // Hasil Nominatim mentah
      [key: string]: any;
    } | null,
  ) => void;
  label?: string;
  error?: string;
  isDisabled?: boolean;
  containerStyle?: object;
  countryCodes?: string; // Opsional: filter berdasarkan kode negara, mis. "id" atau "id,us"
  debounceTime?: number; // Waktu debounce dalam milidetik
  minInputLength?: number; // Panjang input minimal sebelum memicu pencarian
}

// --- Komponen Utama NominatimPlacesInput ---
const NominatimPlacesInput: React.FC<NominatimPlacesInputProps> = ({
  value,
  placeholder = 'Cari Lokasi',
  onPlaceSelect,
  label,
  error,
  isDisabled = false,
  containerStyle,
  countryCodes = 'id', // Default ke Indonesia
  debounceTime = 1000, // Waktu debounce default
  minInputLength = 3, // Minimal 3 karakter untuk mencari
}) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState<NominatimResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestionsList, setShowSuggestionsList] = useState(false);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<TextInput>(null);

  // Efek untuk mengupdate query jika prop `value` berubah dari luar
  useEffect(() => {
    if (value !== query) {
      // Hanya update jika berbeda untuk menghindari loop
      setQuery(value || '');
    }
  }, [value]);

  // Fungsi untuk mengambil saran alamat dari Nominatim
  const fetchAddressSuggestions = useCallback(
    async (text: string) => {
      if (text.length < minInputLength) {
        setSuggestions([]);
        setShowSuggestionsList(false);
        return;
      }
      setIsLoading(true);

      // !!! PENTING: Ganti dengan User-Agent Anda yang sebenarnya !!!
      const userAgent = 'SatuExpat/1.0 (v99@yopmail.com)';
      const params = new URLSearchParams({
        q: text,
        format: 'jsonv2',
        addressdetails: '1', // Meminta detail alamat
        limit: '7', // Jumlah saran yang diinginkan
      });

      // if (countryCodes) {
      //   params.append('countrycodes', countryCodes);
      // }
      // Opsional: tambahkan 'accept-language': 'id' di header untuk preferensi bahasa Indonesia jika didukung
      // params.append('accept-language', 'id,en'); // Tidak semua instance Nominatim mendukung ini via param

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?${params.toString()}`,
          {
            headers: {
              'User-Agent': userAgent,
              'Accept-Language': 'id,en;q=0.9', // Preferensi bahasa di header
            },
          },
        );
        if (!response.ok) {
          // throw new Error(`Nominatim API request failed with status ${response.status}`);
          console.warn(
            `Nominatim API request failed with status ${response.status}`,
          );
          setSuggestions([]);
        } else {
          const data: NominatimResult[] = await response.json();
          setSuggestions(data || []);
        }
      } catch (e) {
        console.warn('Kesalahan saat mengambil data dari Nominatim:', e);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
        // Tampilkan daftar saran hanya jika ada hasil dan query tidak kosong
        setShowSuggestionsList(
          text.length >= minInputLength && suggestions.length > 0,
        );
      }
    },
    [countryCodes, minInputLength, suggestions.length],
  ); // tambahkan suggestions.length agar list bisa muncul jika query sama tapi hasil ada

  // Handler ketika teks input berubah
  const handleInputChange = (text: string) => {
    console.log('Input changed:', text);
    setQuery(text);
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    if (text.trim() === '' || text.length < minInputLength) {
      setSuggestions([]);
      setShowSuggestionsList(false);
      if (onPlaceSelect && text.trim() === '') {
        // Panggil onPlaceSelect dengan null jika input dikosongkan
        onPlaceSelect({description: ''}, null);
      }
      return;
    }

    debounceTimeoutRef.current = setTimeout(() => {
      fetchAddressSuggestions(text);
    }, debounceTime);
  };

  // Handler ketika sebuah saran dipilih
  const handleSuggestionSelected = (selectedPlace: NominatimResult) => {
    setQuery(selectedPlace.display_name); // Isi input dengan nama tampilan alamat
    setSuggestions([]);
    setShowSuggestionsList(false);
    inputRef.current?.blur(); // Tutup keyboard

    if (onPlaceSelect) {
      const processedAddress = getDetailAddressNominatim(selectedPlace);
      const detailsPayload = {
        formatted_address: selectedPlace.display_name,
        geometry: {
          location: {
            lat: parseFloat(selectedPlace.lat),
            lng: parseFloat(selectedPlace.lon),
          },
        },
        formattedAddress: processedAddress, // Ini adalah objek utama yang distandarisasi
        rawNominatimResult: selectedPlace, // Data mentah dari Nominatim
        // address_components: processedAddress.rawNominatimAddress, // Atau bisa langsung dari selectedPlace.address
        place_id: selectedPlace.place_id || selectedPlace.osm_id, // Gunakan place_id atau osm_id Nominatim
      };

      // Bagian 'data' untuk onPlaceSelect, mirip dengan output GooglePlacesAutocomplete
      const dataPayload = {
        description: selectedPlace.display_name,
        place_id: selectedPlace.place_id || selectedPlace.osm_id, // ID dari Nominatim
        // Anda bisa menambahkan properti lain di sini dari selectedPlace jika perlu
        // misalnya: selectedPlace.lat, selectedPlace.lon
        rawNominatimResult: selectedPlace, // Menyertakan hasil mentah jika diperlukan
      };
      onPlaceSelect(dataPayload, detailsPayload);
    }
  };

  // Mengontrol visibilitas daftar saran
  useEffect(() => {
    setShowSuggestionsList(
      query.length >= minInputLength && suggestions.length > 0 && !isLoading,
    );
  }, [query, suggestions, isLoading, minInputLength]);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputWrapper, isDisabled && styles.disabledInput]}>
        <TextInput
          ref={inputRef}
          style={styles.textInput}
          placeholder={placeholder}
          placeholderTextColor={COLORS.greyDark}
          multiline
          value={query}
          onChangeText={handleInputChange}
          editable={!isDisabled}
          onBlur={() => {
            // Beri jeda sedikit agar onPress pada item FlatList bisa tereksekusi
            setTimeout(() => {
              if (suggestions.length === 0) {
                // Hanya hide jika tidak ada suggestion lagi
                setShowSuggestionsList(false);
              }
            }, 200);
          }}
          onFocus={() => {
            if (query.length >= minInputLength && suggestions.length > 0) {
              setShowSuggestionsList(true);
            }
          }}
          clearButtonMode="while-editing"
        />
        {isLoading && (
          <ActivityIndicator
            style={styles.activityIndicator}
            color={COLORS.greyDark}
          />
        )}
      </View>

      {showSuggestionsList && (
        <ScrollView // <--- GUNAKAN ScrollView di sini
          style={[
            styles.suggestionsListView,
            {top: Platform.OS === 'ios' ? 78 : 76 /* Sesuaikan */},
          ]}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true} // Untuk Android, ini bisa membantu interaksi scroll
          // Pastikan style suggestionsListView tidak memiliki properti yang hanya untuk FlatList
        >
          {suggestions.map(item => (
            <TouchableOpacity
              key={item.place_id.toString()} // Pastikan key unik
              style={styles.suggestionRow}
              onPress={() => handleSuggestionSelected(item)}>
              <Text style={styles.suggestionDescription}>
                {item.display_name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

// --- Styles ---
// Menggunakan styles yang ada dan menambahkan/menyesuaikan seperlunya
const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
    // zIndex diperlukan jika suggestionsListView akan overlay elemen lain di bawahnya
    // tergantung pada bagaimana komponen ini ditempatkan dalam layout yang lebih besar.
    // Jika suggestionsListView adalah `position: 'absolute'`, maka container mungkin perlu zIndex tinggi.
  },
  label: {
    fontSize: 16,
    fontFamily: 'Roboto-Medium', // Pastikan font ini tersedia
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  inputWrapper: {
    // Menggantikan inputContainer untuk mengakomodasi ActivityIndicator
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.greyMedium,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    // zIndex: 10, // Naikkan jika perlu agar input di atas list jika list tidak absolute
  },
  textInput: {
    flex: 1,
    paddingHorizontal: 15,
    fontSize: 15,
    fontFamily: 'Roboto-Regular', // Pastikan font ini tersedia
    color: COLORS.textPrimary,
  },
  activityIndicator: {
    paddingHorizontal: 10,
  },
  disabledInput: {
    backgroundColor: COLORS.greyLight,
    opacity: 0.7,
  },
  suggestionsListView: {
    position: 'absolute', // Agar overlay konten di bawahnya
    // 'top' diatur secara inline dalam render berdasarkan tinggi inputWrapper
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderWidth: 1,
    borderTopWidth: 0, // Karena biasanya menempel di bawah input
    borderColor: COLORS.greyMedium,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    maxHeight: 250, // Batasi tinggi daftar
    zIndex: 9999, // Pastikan muncul di atas elemen lain
    elevation: Platform.OS === 'android' ? 5 : 0, // Shadow untuk Android
    // Shadow untuk iOS
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  suggestionRow: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.greyLight,
  },
  suggestionDescription: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontFamily: 'Roboto-Regular',
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    marginTop: 5,
    fontFamily: 'Roboto-Regular',
  },
});

export default NominatimPlacesInput;
