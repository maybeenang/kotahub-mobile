import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {format} from 'date-fns';
import Icon from '@react-native-vector-icons/ionicons';
import COLORS from '../../constants/colors';
import {ForumReply} from '../../types/forum';

interface ForumReplyItemProps {
  reply: ForumReply;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}

const ForumReplyDataItem = ({
  reply,
  onDelete,
  isDeleting = false,
}: ForumReplyItemProps) => {
  const handleDelete = () => {
    Alert.alert('Delete Reply', 'Are you sure you want to delete this reply?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => onDelete(reply.id),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Text style={styles.username}>{reply.created_by}</Text>
          <Text style={styles.date}>
            {format(new Date(reply.created_date), 'MMM dd, yyyy HH:mm')}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleDelete}
          disabled={isDeleting}
          style={styles.deleteButton}>
          <Icon
            name="trash-outline"
            size={20}
            color={isDeleting ? COLORS.greyMedium : COLORS.red}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.content}>{reply.reply_content}</Text>

      {reply.image_lists && reply.image_lists.length > 0 && (
        <View style={styles.imageContainer}>
          {reply.image_lists.map(image => (
            <Image
              key={image.id}
              source={{uri: image.img_url}}
              style={styles.image}
              resizeMode="cover"
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.greyLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontFamily: 'Roboto-Bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textSecondary,
  },
  deleteButton: {
    padding: 8,
  },
  content: {
    fontSize: 14,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textPrimary,
    lineHeight: 20,
    marginBottom: 12,
  },
  imageContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
});

export default ForumReplyDataItem;

