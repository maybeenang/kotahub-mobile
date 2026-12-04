import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  FlatList,
  Dimensions,
  Text,
} from 'react-native';
import Icon from '@react-native-vector-icons/ionicons';
import COLORS from '../../constants/colors';
import HeaderSection from './HeaderSection';
import StyledText from '../common/StyledText';
import {HomeRestaurant} from '../../services/homeService';
import {useHomeQuery} from '../../hooks/useHomeQuery';

const {width} = Dimensions.get('window');

const NUM_COLUMNS = 2;
const ITEM_MARGIN = 8;
const ITEM_WIDTH = (width - ITEM_MARGIN * (NUM_COLUMNS + 1)) / NUM_COLUMNS;

const renderLawyerCard = ({item}: {item: HomeRestaurant}) => (
  <TouchableOpacity
    style={[styles.card, styles.lawyerCard]}
    activeOpacity={0.8}>
    <Image
      source={{uri: item?.image_feature?.img_url}}
      style={styles.lawyerImage}
    />
    <View style={styles.cardContent}>
      <View>
        <StyledText style={styles.lawyerName} numberOfLines={2}>
          {item.biz_name}
        </StyledText>
        <StyledText style={styles.specializationText} numberOfLines={4}>
          {item.city}
        </StyledText>
      </View>
      <View style={styles.ratingContainer}>
        <Icon name="star" size={14} color="#FFC107" />
        <Text style={styles.ratingText}>{item.rating_location}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const LawyerList = () => {
  const {data: lawyers, isLoading, error} = useHomeQuery();

  if (isLoading) {
    return (
      <View style={styles.sectionContainer}>
        <HeaderSection
          title="Lawyers"
          subtitle="Temukan konsultan hukum"
          goto="Lawyers"
        />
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
        <HeaderSection
          title="Lawyers"
          subtitle="Temukan konsultan hukum"
          goto="Lawyers"
        />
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

  if (!lawyers || lawyers.lists_restaurants.length === 0) {
    return (
      <View style={styles.sectionContainer}>
        <HeaderSection
          title="Lawyers"
          subtitle="Temukan konsultan hukum"
          goto="Lawyers"
        />
        <View
          style={[
            styles.horizontalListPadding,
            {alignItems: 'center', justifyContent: 'center', minHeight: 120},
          ]}>
          <StyledText>Tidak ada data lawyers</StyledText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.sectionContainer}>
      <HeaderSection
        title="Lawyers"
        subtitle="Temukan konsultan hukum"
        goto="Lawyers"
      />
      <FlatList
        data={lawyers.lists_restaurants.slice(0, 4)}
        scrollEnabled={false}
        renderItem={renderLawyerCard}
        numColumns={2}
        keyExtractor={item => item.id}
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
    padding: ITEM_MARGIN / 2,
  },
  card: {
    padding: 8,
    backgroundColor: COLORS.white,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: COLORS.greyDark,
    shadowOffset: {width: 1, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  lawyerCard: {
    width: ITEM_WIDTH,
    minHeight: ITEM_WIDTH,
    margin: ITEM_MARGIN / 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  lawyerImage: {
    width: '100%',
    height: 166,
    borderRadius: 8,
  },
  cardContent: {
    padding: 10,
    flex: 1,
    justifyContent: 'space-between',
  },
  lawyerName: {
    fontSize: 16,
    color: COLORS.textPrimary,
    lineHeight: 24,
  },
  specializationLabel: {
    fontSize: 14,
    marginTop: 10,
    marginBottom: 4,
    color: COLORS.textSecondary,
  },
  specializationText: {
    fontSize: 15,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  experienceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  experienceText: {
    marginLeft: 4,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});

export default LawyerList;
