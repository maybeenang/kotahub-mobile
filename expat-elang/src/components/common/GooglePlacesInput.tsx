import React, {useRef, useEffect} from 'react';
import {StyleSheet, Text, View, Platform} from 'react-native';
import {GooglePlacesAutocomplete} from 'react-native-google-places-autocomplete';
import COLORS from '../../constants/colors';

// Function to process and standardize address data from Google Maps API
function getDetailAddress(address: any[]) {
  let country, countrycode, state, county, city, district, subdistrict, zip;
  let administrative_area_level_2,
    administrative_area_level_3,
    administrative_area_level_4,
    locality,
    sublocality;

  for (const component of address) {
    const types = component.types;
    if (types.includes('administrative_area_level_1')) {
      state = component.short_name;
    }
    if (types.includes('administrative_area_level_2')) {
      administrative_area_level_2 = component.short_name;
    }
    if (types.includes('administrative_area_level_3')) {
      administrative_area_level_3 = component.short_name;
    }
    if (types.includes('administrative_area_level_4')) {
      administrative_area_level_4 = component.short_name;
    }
    if (types.includes('locality')) {
      locality = component.long_name;
    }
    if (types.includes('sublocality')) {
      sublocality = component.long_name;
    }
    if (types.includes('postal_code')) {
      zip = component.long_name;
    }
    if (types.includes('country')) {
      country = component.long_name;
      countrycode = component.short_name;
    }
  }

  if (countrycode === 'US') {
    county = administrative_area_level_2;
    city = locality;
    district = sublocality;
  }
  if (countrycode === 'ID') {
    city = administrative_area_level_2;
    district = administrative_area_level_3;
    subdistrict = administrative_area_level_4;
  }

  return {
    country,
    countrycode,
    state,
    county,
    city,
    district,
    subdistrict,
    zip,
  };
}

interface GooglePlacesInputProps {
  /** Value to be displayed in the input */
  value?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Function to handle place selection */
  onPlaceSelect?: (data: any, details: any) => void;
  /** Label text to display above the input */
  label?: string;
  /** Error message to display below the input */
  error?: string;
  /** Whether the input is disabled */
  isDisabled?: boolean;
  /** Custom styling for the container */
  containerStyle?: object;
}

const GooglePlacesInput: React.FC<GooglePlacesInputProps> = ({
  value,
  placeholder = 'Search for a Location',
  onPlaceSelect,
  label,
  error,
  isDisabled = false,
  containerStyle,
}) => {
  const ref = useRef<any>(null);

  // Set initial text value when component mounts or value changes
  useEffect(() => {
    if (ref.current && value) {
      ref.current.setAddressText(value);
    }
  }, [value]);

  const handleSelection = (data: any, details: any = null) => {
    if (onPlaceSelect && details) {
      // Process address components using getDetailAddress function
      const formattedAddress = details.address_components
        ? getDetailAddress(details.address_components)
        : null;

      // Call the callback with processed data
      onPlaceSelect(data, {
        ...details,
        formattedAddress, // Add the formatted address data to details
      });

      // Update the text input to avoid dropdown remaining open
      if (ref.current) {
        ref.current.setAddressText(
          details?.formatted_address || data.description || '',
        );
      }
    } else if (onPlaceSelect) {
      onPlaceSelect(data, details);
    }
  };

  const handleTextChange = (text: string) => {
    // Pass empty selection when text is cleared
    if (text === '' && onPlaceSelect) {
      onPlaceSelect({description: ''}, null);
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View style={[styles.inputContainer, isDisabled && styles.disabledInput]}>
        <GooglePlacesAutocomplete
          ref={ref}
          placeholder={placeholder}
          textInputProps={{
            placeholderTextColor: COLORS.greyDark,
            editable: !isDisabled,
            style: styles.textInput,
            clearButtonMode: 'while-editing',
            onChangeText: handleTextChange,
          }}
          styles={{
            container: styles.autocompleteContainer,
            listView: styles.listView,
            row: styles.row,
            separator: styles.separator,
            description: styles.description,
            poweredContainer: {display: 'none'},
          }}
          onPress={(data, details = null) => handleSelection(data, details)}
          query={{
            key: 'AIzaSyCPipv6QcL3CmqDtjuVTe-s4SB-W_e8fiA',
            language: 'en',
          }}
          enablePoweredByContainer={false}
          predefinedPlaces={[]}
          autoFillOnNotFound={false}
          currentLocation={false}
          debounce={400}
          disableScroll={true}
          enableHighAccuracyLocation={true}
          fetchDetails={true}
          filterReverseGeocodingByTypes={[
            'locality',
            'administrative_area_level_1',
            'administrative_area_level_2',
            'administrative_area_level_3',
            'administrative_area_level_4',
            'country',
            'postal_code',
          ]}
          GooglePlacesDetailsQuery={{
            fields: 'formatted_address,geometry,address_components',
          }}
          isRowScrollable={false}
          keyboardShouldPersistTaps="handled"
          listHoverColor="#f5f5f5"
          listUnderlayColor="#f5f5f5"
          listViewDisplayed={false}
          keepResultsAfterBlur={false}
          minLength={2}
          nearbyPlacesAPI="GooglePlacesSearch"
          numberOfLines={2}
          onFail={e => {
            console.warn('Google Place Failed : ', e);
          }}
          onNotFound={() => {}}
          onTimeout={() =>
            console.warn('google places autocomplete: request timeout')
          }
          predefinedPlacesAlwaysVisible={false}
          suppressDefaultStyles={true}
          textInputHide={false}
          timeout={10000}
        />
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontFamily: 'Roboto-Medium',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: COLORS.greyMedium,
    borderRadius: 8,
    backgroundColor: COLORS.white,
  },
  autocompleteContainer: {
    flex: 0,
    width: '100%',
    zIndex: 1,
  },
  textInput: {
    height: Platform.OS === 'ios' ? 48 : 46,
    paddingHorizontal: 15,
    fontSize: 15,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textPrimary,
  },
  disabledInput: {
    backgroundColor: COLORS.greyLight,
    opacity: 0.7,
  },
  listView: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 48 : 46,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: COLORS.greyMedium,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    maxHeight: 200,
    zIndex: 9999,
    elevation: 3,
    overflow: 'hidden',
  },
  row: {
    padding: 13,
    height: 'auto',
    flexDirection: 'row',
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.greyLight,
  },
  description: {
    color: COLORS.textPrimary,
    fontSize: 14,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    marginTop: 5,
  },
});

export default GooglePlacesInput;
