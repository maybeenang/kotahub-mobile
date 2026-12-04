import React, {memo} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
} from 'react-native';
import COLORS from '../../constants/colors';
import HeaderSection from './HeaderSection';
import StyledText from '../common/StyledText';
import {useHomeQuery} from '../../hooks/useHomeQuery';
import {HomeBlog} from '../../services/homeService';

const renderBlogCard = ({item}: {item: HomeBlog}) => (
  <TouchableOpacity
    style={styles.blogItemContainer}
    onPress={() => {}}
    activeOpacity={0.7}>
    {item.image_feature.img_url && (
      <Image
        source={{uri: item.image_feature.img_url}}
        style={styles.blogItemImage}
        resizeMode="cover"
      />
    )}
    {!item.image_feature.img_url && (
      <View style={[styles.blogItemImage, styles.imagePlaceholder]}>
        <StyledText style={styles.placeholderText}>No Image</StyledText>
      </View>
    )}
    <View style={styles.blogItemTextContainer}>
      <StyledText style={styles.blogItemTitle} numberOfLines={3}>
        {item.blog_title}
      </StyledText>

      <StyledText numberOfLines={3}>{item.blog_content_excerpt}</StyledText>
    </View>
  </TouchableOpacity>
);

const BlogList = () => {
  const {data, error, isLoading} = useHomeQuery();

  if (isLoading) {
    return (
      <View style={styles.sectionContainer}>
        <HeaderSection subtitle="Rekomendasi Blog" title="Blog" goto="Blog" />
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
        <HeaderSection subtitle="Rekomendasi Blog" title="Blog" goto="Blog" />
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
      <HeaderSection subtitle="Rekomendasi Blog" title="Blog" goto="Blog" />
      <FlatList
        horizontal
        data={data?.lists_blog}
        renderItem={renderBlogCard}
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
  blogItemContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: COLORS.white,
    minHeight: 80,
    borderWidth: 1,
    borderRadius: 10,
    borderColor: COLORS.greyMedium,
    padding: 10,
  },
  blogItemImage: {
    width: 90,
    height: 90,
    borderRadius: 8,
    marginRight: 15,
    backgroundColor: COLORS.greyLight,
  },
  blogItemTextContainer: {
    flex: 1,
  },
  blogItemTitle: {
    fontSize: 16,
    marginBottom: 8,
    lineHeight: 21,
    fontWeight: 'bold',
  },
  blogItemMetaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between', // Author kiri, date kanan
    alignItems: 'center', // Sejajarkan vertikal
  },
  blogItemAuthor: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  blogItemDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  imagePlaceholder: {
    backgroundColor: COLORS.greyLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 10,
    color: COLORS.greyDark,
  },
});

export default memo(BlogList);
