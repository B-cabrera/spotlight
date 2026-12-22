import { useState } from 'react';
import { useAuth } from '@/auth/AuthProvider';
import { ErrorScreen } from '@/components/ErrorScreen';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { useGenresQuery } from '@/fetcher/queries/useGenresQuery';
import { useDelayedLoading } from '@/hooks/useDelayedLoading';
import { BioStep } from './BioStep';
import { ProfileDetailsStep, type ProfileDetails } from './ProfileDetailsStep';
import { ProfilePictureStep } from './ProfilePictureStep';

type SetupStep = 'details' | 'bio' | 'picture';

/** Turns a verified phone number into a full account. */
export function ProfileSetupScreen() {
  const [step, setStep] = useState<SetupStep>('details');
  const [details, setDetails] = useState<ProfileDetails>({
    username: '',
    genrePreferences: [],
    city: '',
  });
  const [signedUrl, setSignedUrl] = useState('');
  const { signIn, signOut } = useAuth();

  return (
    <Screen>
      {step === 'details' && (
        <Button onPress={signOut}>
          <Text>Log out</Text>
        </Button>
      )}
      {step === 'bio' && (
        <Button onPress={() => setStep('details')}>
          <Text>Back</Text>
        </Button>
      )}

      {step === 'details' && (
        <DetailsStepWithGenres
          defaultDetails={details}
          onSubmit={(submitted) => {
            setDetails(submitted);
            setStep('bio');
          }}
        />
      )}
      {step === 'bio' && (
        <BioStep
          details={details}
          next={(url) => {
            setSignedUrl(url);
            setStep('picture');
          }}
        />
      )}
      {step === 'picture' && <ProfilePictureStep signedUrl={signedUrl} next={signIn} />}
    </Screen>
  );
}

type DetailsStepWithGenresProps = {
  defaultDetails: ProfileDetails;
  onSubmit: (details: ProfileDetails) => void;
};

function DetailsStepWithGenres(props: DetailsStepWithGenresProps) {
  const { data, error, isLoading, refetch } = useGenresQuery();
  const { delayedLoading } = useDelayedLoading(isLoading);

  if (error) {
    return (
      <ErrorScreen
        titleText="Oh no!"
        error={error}
        retryable
        retryFn={() => void refetch()}
        retryButtonText="Try again"
      />
    );
  }

  if (delayedLoading) {
    return (
      <LoadingScreen
        mainText="Fetching content..."
        descriptionText="We are loading the data needed to continue."
      />
    );
  }

  return data && <ProfileDetailsStep genres={data.genres} {...props} />;
}
