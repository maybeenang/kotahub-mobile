import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Image,
  Dimensions,
  StatusBar,
  ScrollView,
  Linking,
  Alert,
  TouchableOpacity,
} from 'react-native';
import Swiper from 'react-native-swiper';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../../navigation/types';
import {useEventDetailQuery} from '../../../hooks/useEventQuery';
import LoadingScreen from '../../LoadingScreen';
import ErrorScreen from '../../ErrorScreen';
import {ProcessedEventItem} from '../../../types/event';
import EventItemCard from '../../../components/event/EventItemCard';
import COLORS from '../../../constants/colors';
import StyledText from '../../../components/common/StyledText';
import ContentRenderer from '../../../components/common/ContentRenderer';
import ContactInfoItem from '../../../components/common/ContactInfoItem';
import Icon from '@react-native-vector-icons/ionicons';

type Props = NativeStackScreenProps<RootStackParamList, 'EventDetail'>;

const {width} = Dimensions.get('window');
const IMAGE_HEIGHT = width * 0.6;

const EventDetailScreen = ({route, navigation}: Props) => {
  const {eventId, categoryId} = route.params;
  const {data, isLoading, error, refetch} = useEventDetailQuery(
    eventId,
    categoryId,
  );

  const handleOpenMap = (query: string) => {
    const encodedAddress = encodeURIComponent(query);
    const url = `geo:0,0?q=${encodedAddress}`;

    try {
      Linking.openURL(url);
    } catch (e) {
      console.error('Failed to open map:', e);
      Alert.alert(
        'Error',
        'Tidak dapat membuka peta. Pastikan aplikasi peta terpasang.',
      );
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }
  if (error || !data?.mainEvent) {
    return (
      <ErrorScreen
        error={error}
        refetch={refetch}
        placeholder="Gagal memuat detail event"
      />
    );
  }

  const {mainEvent, recentEvents} = data;

  const renderRecentEvent = ({item}: {item: ProcessedEventItem}) => {
    return (
      <EventItemCard
        item={item}
        navigation={navigation}
        showActionMenu={false}
        catId={categoryId}
      />
    );
  };

  const renderPagination = (index: number, total: number) => (
    <View style={styles.paginationStyle}>
      <Text style={styles.paginationText}>
        {index + 1}/{total}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <ScrollView>
        {mainEvent.imageUrls.length > 0 ? (
          <Swiper
            style={styles.swiperWrapper}
            height={IMAGE_HEIGHT}
            showsButtons={false}
            loop={false}
            renderPagination={renderPagination}
            loadMinimal
            loadMinimalSize={1}>
            {mainEvent.imageUrls.map((url, index) => (
              <View style={styles.slide} key={`${mainEvent.id}-img-${index}`}>
                <Image
                  source={{uri: url}}
                  style={styles.image}
                  resizeMode="cover"
                />
              </View>
            ))}
          </Swiper>
        ) : (
          <View
            style={[
              styles.slide,
              {height: IMAGE_HEIGHT, backgroundColor: COLORS.greyLight},
            ]}>
            <StyledText style={{color: COLORS.greyDark}}>
              Gambar tidak tersedia
            </StyledText>
          </View>
        )}

        <View style={styles.infoSection}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              marginBottom: 8,
            }}>
            <StyledText
              style={{
                ...styles.metaText,
                color: COLORS.white,
                backgroundColor: COLORS.primary,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 4,
              }}>
              {mainEvent.categoryName}
            </StyledText>
          </View>
          <StyledText style={styles.title}>{mainEvent.title}</StyledText>
          <View style={styles.metaContainer}>
            <View style={styles.metaChild}>
              <Icon name="location-outline" size={16} style={styles.metaIcon} />
              <StyledText style={styles.metaText}>
                {mainEvent.location}
              </StyledText>
              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.white,
                  borderColor: COLORS.primary,
                  borderWidth: 1,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 4,
                }}
                onPress={() => handleOpenMap(mainEvent.location)}>
                <StyledText
                  style={[
                    styles.metaText,
                    {
                      color: COLORS.primary,
                      fontSize: 14,
                    },
                  ]}>
                  Direction
                </StyledText>
              </TouchableOpacity>
            </View>
            {mainEvent.address && (
              <View style={styles.metaChild}>
                <Icon
                  name="location-outline"
                  size={16}
                  style={styles.metaIcon}
                />
                <StyledText style={styles.metaText}>
                  {mainEvent.address}
                </StyledText>
              </View>
            )}

            <View style={styles.metaChild}>
              <Icon name="calendar-outline" size={16} style={styles.metaIcon} />
              <StyledText style={styles.metaText}>
                {mainEvent.dateTimeFormatted}
              </StyledText>
            </View>

            {mainEvent.maxCapacity && (
              <>
                <View style={styles.metaChild}>
                  <Icon name="people" size={16} style={styles.metaIcon} />
                  <StyledText style={styles.metaText}>
                    {mainEvent.maxCapacity}
                  </StyledText>
                </View>
              </>
            )}
            {mainEvent.organizer && (
              <>
                <ContactInfoItem
                  type="phone"
                  value={mainEvent.organizer.name || null}
                  label="Organizer Name"
                  icon="person-outline"
                  disabled={true}
                />

                <ContactInfoItem
                  type="email"
                  value={mainEvent.organizer.email || null}
                  label="Organizer Email"
                  icon="mail-outline"
                />

                <ContactInfoItem
                  type="phone"
                  value={mainEvent.organizer.phone || null}
                  label="Organizer Phone"
                  icon="call-outline"
                />
              </>
            )}
          </View>
        </View>

        <View style={styles.descriptionSection}>
          <ContentRenderer content={mainEvent.description} />
        </View>

        {recentEvents && recentEvents.length > 0 && (
          <>
            <View style={styles.separator} />
            <View style={styles.recentSection}>
              <Text style={styles.sectionTitle}>Event Terbaru Lainnya</Text>
            </View>
          </>
        )}

        <FlatList
          data={recentEvents}
          renderItem={renderRecentEvent}
          keyExtractor={item => `recent-${item.id}`}
          contentContainerStyle={styles.listContentContainer}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  swiperWrapper: {},
  slide: {
    width: width,
    height: IMAGE_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  paginationStyle: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 15,
  },
  paginationText: {
    color: COLORS.white,
    fontSize: 11,
    fontFamily: 'Roboto-Medium',
  },
  infoSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
  },
  title: {
    fontFamily: 'Roboto-Bold',
    fontSize: 20,
    color: COLORS.textPrimary,
    marginBottom: 12,
    lineHeight: 28,
  },
  metaContainer: {
    gap: 4,
    marginBottom: 8,
  },
  metaIcon: {
    marginRight: 8,
  },
  metaText: {
    fontFamily: 'Roboto-Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  // Separator
  separator: {
    height: 6,
    backgroundColor: COLORS.greyLight,
    marginVertical: 10,
  },
  descriptionSection: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontFamily: 'Roboto-Bold',
    fontSize: 16,
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  descriptionText: {
    fontFamily: 'Roboto-Regular',
    fontSize: 16,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  recentSection: {
    paddingHorizontal: 20,
    paddingTop: 15,
  },
  listContentContainer: {
    paddingBottom: 20,
    paddingHorizontal: 10,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metaSeparator: {
    color: COLORS.textSecondary,
  },
  metaChild: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    maxWidth: '100%',
  },
});

export default EventDetailScreen;
