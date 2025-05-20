import { View } from 'react-native';
import { UsernameDisplay } from '../../../utils/profile-utils/UsernameDisplay';
import { ProfileInfoDisplay } from '../../../utils/profile-utils/ProfileInfoDisplay';
import { BioDisplay } from '../../../utils/profile-utils/BioDisplay';
import { EditProfileModal } from '../../../utils/profile-utils/EditProfileModal';
import { useEffect, useState } from 'react';
import { useGetGenrePreferencesQuery } from '../../../fetcher/queries/useGetGenrePreferencesQuery';

type UpperProfileInfoProps = {
  userProfileData:
    | {
        userId: string;
        username: string;
        userBio: string | null;
        userCity: string;
        supporterCount: number;
        supportingCount: number;
        initPosts: {
          id: number;
          artistId: string | null;
          genre: number | null;
          songId: number | null;
          submittedForSpotlight: boolean | null;
          submittedTimestamp: Date | null;
          spotlightedTimestamp: Date | null;
        }[];
        pfpLink: string | null;
        totalPostCount: number;
      }
    | undefined;
  isLoadingProfile: boolean;
};

export type ProfileData = {
  prevUsername: string;
  currentUsername: string;
  prevBio: string | null;
  currentBio: string | null;
  prevPfpUrl: string | null;
  currentPfpUrl: string | null;
} | null;

export default function UpperProfileInfo({
  isLoadingProfile,
  userProfileData,
}: UpperProfileInfoProps) {
  const [profileData, setProfileData] = useState<ProfileData>();
  const [allGenres, setAllGenres] = useState<string[] | null>();
  const [initialPreferredGenres, setInitialPreferrredGenres] = useState<string[]>([]);
  const [optimisticUpdate, setOptimisticUpdate] = useState(false);
  const { data, error, isPending } = useGetGenrePreferencesQuery();

  useEffect(() => {
    if (userProfileData && profileData == null)
      setProfileData({
        prevUsername: userProfileData.username,
        currentUsername: userProfileData.username,
        prevBio: userProfileData.userBio,
        currentBio: userProfileData.userBio,
        prevPfpUrl: userProfileData.pfpLink,
        currentPfpUrl: userProfileData.pfpLink,
      });

    if (data && allGenres == null) {
      const allGenresList: string[] = [];
      const initialPreferredGenresList: string[] = [];
      data.map((genre) => {
        allGenresList.push(genre.genre);
        if (genre.isPreferred) initialPreferredGenresList.push(genre.genre);
      });

      setAllGenres(allGenresList);
      setInitialPreferrredGenres(initialPreferredGenresList);
    }
  }, [userProfileData, data]);

  return (
    <View style={{ display: 'flex' }}>
      <UsernameDisplay
        isLoading={isLoadingProfile}
        username={
          (optimisticUpdate ? profileData?.currentUsername : profileData?.prevUsername) ?? null
        }
      />
      <ProfileInfoDisplay
        isLoading={isLoadingProfile}
        pfpLink={(optimisticUpdate ? profileData?.currentPfpUrl : profileData?.prevPfpUrl) ?? ''}
        postCount={userProfileData?.totalPostCount ?? 0}
        supporterCount={userProfileData?.supporterCount ?? 0}
        supportingCount={userProfileData?.supportingCount ?? 0}
      />
      <BioDisplay
        bio={(optimisticUpdate ? profileData?.currentBio : profileData?.prevBio) ?? null}
      />

      {profileData && (
        <EditProfileModal
          isLoading={isLoadingProfile}
          profileData={profileData}
          modifyProfileData={setProfileData}
          allGenres={allGenres ?? []}
          initialPreferredGenres={initialPreferredGenres}
          optimisticUpdate={() => {
            setOptimisticUpdate(true);
          }}
          rollback={() => {
            setProfileData((prev) => {
              return {
                ...prev,
                prevUsername: userProfileData!.username,
                currentUsername: userProfileData!.username,
                prevBio: userProfileData!.userBio,
                currentBio: userProfileData!.userBio,
                prevPfpUrl: userProfileData!.pfpLink,
                currentPfpUrl: userProfileData!.pfpLink,
              } as ProfileData;
            });

            setOptimisticUpdate(false);
          }}
          confirm={() => {
            setProfileData((prev) => {
              return {
                ...prev,
                prevBio: profileData.currentBio,
                prevUsername: profileData.currentUsername,
                prevPfpUrl: profileData.currentPfpUrl,
              } as ProfileData;
            });

            setOptimisticUpdate(false);
          }}
        />
      )}
    </View>
  );
}
