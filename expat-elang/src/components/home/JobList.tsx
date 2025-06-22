import React, {memo} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, FlatList} from 'react-native';
import Icon from '@react-native-vector-icons/ionicons';
import COLORS from '../../constants/colors';
import HeaderSection from './HeaderSection';
import StyledText from '../common/StyledText';
import {useHomeQuery} from '../../hooks/useHomeQuery';
import {HomeJob} from '../../services/homeService';

const renderJobCard = ({item}: {item: HomeJob}) => (
  <TouchableOpacity
    style={styles.cardContainer}
    onPress={() => {}}
    activeOpacity={0.8}>
    <View style={styles.header}>
      <View style={styles.headerText}>
        <Text style={styles.title} numberOfLines={1}>
          {item.jobs_judul}
        </Text>
        <Text style={styles.company} numberOfLines={1}>
          {item.biz_name}
        </Text>
      </View>
    </View>
    <View style={styles.body}>
      <View style={styles.infoRow}>
        <Icon
          name="location-outline"
          size={14}
          color={COLORS.textSecondary}
          style={styles.infoIcon}
        />
        <Text style={styles.infoText} numberOfLines={1}>
          {item.jobs_location_city}
        </Text>
      </View>
      <View
        style={[
          styles.infoRow,
          {alignItems: 'center', justifyContent: 'space-between'},
        ]}>
        {item.salary_tipe !== 'DOE' && (
          <View style={styles.infoRow}>
            <Icon
              name="cash-outline"
              size={14}
              color={COLORS.primary}
              style={styles.infoIcon}
            />
            <Text style={[styles.infoText, {color: COLORS.primary}]}>
              {item.salary_range_start} / {item.salary_tipe}
            </Text>
          </View>
        )}

        <Text style={styles.dateText}>{item.jobs_post_exp_date}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const JobList = () => {
  const {data, error, isLoading} = useHomeQuery();

  if (isLoading) {
    return (
      <View style={styles.sectionContainer}>
        <HeaderSection subtitle="Rekomendasi Job" title="Job" goto="Jobs" />
        <View
          style={[
            styles.horizontalListPadding,
            {alignItems: 'center', justifyContent: 'center', minHeight: 120},
          ]}>
          <StyledText>Loading...</StyledText>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.sectionContainer}>
        <HeaderSection subtitle="Rekomendasi Job" title="Job" goto="Jobs" />
        <View
          style={[
            styles.horizontalListPadding,
            {alignItems: 'center', justifyContent: 'center', minHeight: 120},
          ]}>
          <StyledText>{error?.message}</StyledText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.sectionContainer}>
      <HeaderSection subtitle="Rekomendasi Job" title="Job" goto="Jobs" />
      <FlatList
        data={data?.lists_jobs}
        scrollEnabled={false}
        renderItem={renderJobCard}
        keyExtractor={item => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalListPadding}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  sectionContainer: {
    marginBottom: 25,
  },
  horizontalListPadding: {
    paddingHorizontal: 20,
    paddingRight: 5,
  },
  card: {
    padding: 8,
    backgroundColor: COLORS.white,
    borderRadius: 10,
    marginRight: 15,
    marginBottom: 10,
    overflow: 'hidden',
    shadowColor: COLORS.greyDark,
    shadowOffset: {width: 1, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: 15,
    borderWidth: 0.5,
    borderColor: COLORS.greyDrawerItem,
    marginBottom: 15,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  logo: {
    width: 45,
    height: 45,
    borderRadius: 6,
    marginRight: 12,
    backgroundColor: COLORS.greyLight, // Background jika gambar transparan/gagal load
  },
  headerText: {
    flex: 1, // Agar teks bisa memanjang dan tag tetap di kanan (jika ada)
  },
  title: {
    fontFamily: 'Roboto-Bold',
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  company: {
    fontFamily: 'Roboto-Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  body: {},
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIcon: {
    marginRight: 6,
  },
  infoText: {
    fontFamily: 'Roboto-Regular',
    fontSize: 13,
    color: COLORS.textSecondary,
    flexShrink: 1, // Agar bisa wrap jika panjang
  },
  dateText: {
    fontFamily: 'Roboto-Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});

export default memo(JobList);
