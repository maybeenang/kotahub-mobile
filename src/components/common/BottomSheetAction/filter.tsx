import React, {useCallback, useMemo} from 'react';
import {StyleSheet, View, StyleProp, ViewStyle, TextStyle} from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  BottomSheetModalProps,
} from '@gorhom/bottom-sheet';
import StyledText from '../StyledText';
import COLORS from '../../../constants/colors';

// --- Tipe Data ---

/**
 * Mendefinisikan struktur untuk setiap item aksi dalam bottom sheet.
 */
export interface FilterItem {
  label?: string;
  children: React.ReactNode;
}

/**
 * Props untuk komponen BottomSheetAction universal.
 */
interface BottomSheetActionProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal | null>;
  filters: FilterItem[];
  title?: string;
  handleSheetChanges?: (index: number) => void;
  snapPoints?: (string | number)[];
  modalProps?: Partial<
    Omit<BottomSheetModalProps, 'children' | 'snapPoints' | 'onChange' | 'ref'>
  >;
  containerStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
}

const BottomSheetFilter: React.FC<BottomSheetActionProps> = ({
  bottomSheetModalRef,
  filters,
  title,
  handleSheetChanges,
  snapPoints: customSnapPoints,
  modalProps,
  containerStyle,
  titleStyle,
}) => {
  // Default snap points jika tidak disediakan
  const snapPoints = useMemo(
    () => customSnapPoints || ['90%'],
    [customSnapPoints],
  );

  // Callback untuk backdrop, menutup sheet saat ditekan
  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close" // Atau 'collapse' jika Anda lebih suka
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0} // Default index saat muncul
      snapPoints={snapPoints}
      onChange={handleSheetChanges}
      backdropComponent={renderBackdrop}
      {...modalProps} // Sebarkan props modal tambahan
    >
      <BottomSheetView style={[styles.bottomSheetContainer, containerStyle]}>
        {/* Judul Opsional */}
        {title && (
          <StyledText style={[styles.title, titleStyle]}>{title}</StyledText>
        )}

        {/* Render Tombol Aksi */}
        {filters.map((filter, index) => (
          <View key={index}>
            {filter.label && (
              <StyledText
                style={[
                  styles.title,
                  {
                    textAlign: 'left',
                    marginBottom: 4, // Jarak bawah dari label ke tombol
                  },
                ]}>
                {filter.label}
              </StyledText>
            )}

            {filter.children ? (
              filter.children // Render children jika ada
            ) : (
              <StyledText style={styles.buttonText}>
                No actions available
              </StyledText>
            )}
          </View>
        ))}
      </BottomSheetView>
    </BottomSheetModal>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  bottomSheetContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24, // Beri padding bawah
    gap: 10, // Jarak antar elemen di dalam sheet
  },
  title: {
    fontSize: 18,
    fontFamily: 'Roboto-Bold', // Sesuaikan font
    color: COLORS.textPrimary,
    marginBottom: 16, // Jarak bawah dari judul ke tombol pertama
    textAlign: 'center',
  },
  button: {
    // Margin atau styling tambahan untuk setiap tombol jika perlu
    // Contoh: flexDirection: 'row', alignItems: 'center', justifyContent: 'center' // Jika ada ikon
  },
  icon: {
    marginRight: 8, // Jarak antara ikon dan teks
  },
  buttonText: {
    fontSize: 16,
    fontFamily: 'Roboto-Medium', // Sesuaikan font
    textAlign: 'center', // Pusatkan teks jika tidak ada ikon
  },
  primaryText: {
    color: COLORS.white,
  },
  secondaryText: {
    color: COLORS.primary, // Warna default untuk secondary/varian lain
  },
  dangerText: {
    color: COLORS.red, // Warna untuk varian 'danger'
  },
});

export default BottomSheetFilter;
