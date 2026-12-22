import { View } from 'react-native';
import type { UserProfileResponse } from '@spotlight/contracts';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { IonIcon } from '@/components/icons';

export function ProfileSummary({ profile }: { profile: UserProfileResponse }) {
  const counts = [
    { label: 'snippets', value: profile.totalPostCount },
    { label: 'supporters', value: profile.supporterCount },
    { label: 'supporting', value: profile.supportingCount },
  ];

  return (
    <View>
      <Text className="text-center font-bold text-[20px]">
        {profile.username == null ? '...' : `@${profile.username}`}
      </Text>
      <View className="flex-row px-5">
        <Avatar alt="Profile picture" className="size-20">
          <AvatarImage source={{ uri: profile.pfpLink ?? undefined }} />
          <AvatarFallback>
            <IonIcon name="person-sharp" size={40} className="text-white opacity-50" />
          </AvatarFallback>
        </Avatar>
        <View className="flex-1 flex-row items-center justify-around">
          {counts.map(({ label, value }) => (
            <View key={label} className="items-center gap-[5px]">
              <Text className="font-bold text-[16px]">{value}</Text>
              <Text className="text-[13px]">{label}</Text>
            </View>
          ))}
        </View>
      </View>
      {profile.userBio ? (
        <View className="mt-[10px] px-5">
          <Text className="text-[13px]">{profile.userBio}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function ProfileSummarySkeleton() {
  return (
    <View testID="profile-skeleton">
      <Text className="text-center font-bold text-[20px]">...</Text>
      <View className="flex-row px-5">
        <Skeleton className="size-20 rounded-full" />
      </View>
    </View>
  );
}
