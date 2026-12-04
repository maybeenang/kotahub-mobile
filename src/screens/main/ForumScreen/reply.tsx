import React from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../../navigation/types';
import COLORS from '../../../constants/colors';
import LoadingScreen from '../../LoadingScreen';
import ErrorScreen from '../../ErrorScreen';
import ForumReplyDataItem from '../../../components/forum/ForumReplyDataItem';
import {
  useForumDeleteReplyMutation,
  useForumReplyDataQuery,
} from '../../../hooks/useForumQuery';
import EmptyScreen from '../../EmptyScreen';

interface ForumReplyScreenProps
  extends NativeStackScreenProps<RootStackParamList, 'ForumReply'> {}

const ForumReplyScreen = ({route}: ForumReplyScreenProps) => {
  const {forumId} = route.params;
  console.log(route.params);

  const {
    data: repliesData,
    isLoading,
    error,
    refetch,
  } = useForumReplyDataQuery(forumId);

  const deleteMutation = useForumDeleteReplyMutation(forumId);

  const handleDeleteReply = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      Alert.alert('Success', 'Reply deleted successfully');
    } catch (e: any) {
      Alert.alert(
        'Error',
        e.response?.data?.message || 'Failed to delete reply',
      );
    }
  };

  if (isLoading) {
    return <LoadingScreen text="Loading replies..." />;
  }

  if (error) {
    return (
      <ErrorScreen
        error={error}
        placeholder="Failed to load replies"
        refetch={refetch}
      />
    );
  }

  if (!repliesData || repliesData.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

        <EmptyScreen />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContentContainer}>
        <View style={styles.container}>
          {repliesData?.map(reply => (
            <ForumReplyDataItem
              key={reply.id}
              reply={reply}
              onDelete={handleDeleteReply}
              isDeleting={deleteMutation.isPending}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingBottom: 20,
  },
  container: {
    padding: 16,
  },
});

export default ForumReplyScreen;

