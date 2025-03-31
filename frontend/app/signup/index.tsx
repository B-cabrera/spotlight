import { SafeAreaView, Text } from 'react-native';
import { SpotlightButton } from '../../components/SpotlightButton';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { globalStyles } from '../../globalStyles';
import SignUpPhoneNumberStep from './SignUpPhoneNumberStep';
import VerifyOtpStep from './VerifyOtpStep';
import { useGenresQuery } from '../../fetcher/queries/useGenresQuery';
import { useDelayedLoading } from '../../hooks/useDelayedLoading';
import { LoadingScreen } from '../../util-screens/LoadingScreen';
import { ErrorScreen } from '../../util-screens/ErrorScreen';
import CompleteProfileStep from './CompleteProfileStep';
import AddBioStep from './AddBioStep';
import ProfilePictureUploadStep from './ProfilePictureUploadStep';

enum SignUpSteps {
  PHONE_NUMBER = 'phone number',
  VERIFY = 'verify',
  COMPLETE_PROFILE = 'complete profile',
  BIO = 'bio',
  PFP = 'pfp',
}

export default function SignUpScreen() {
  const [currentStep, setCurrentStep] = useState<`${SignUpSteps}`>(SignUpSteps.PHONE_NUMBER);
  const [finalPhoneNumber, setFinalPhoneNumber] = useState<string>('');
  const [currentError, setCurrentError] = useState<Error | null>(null);
  const [accountDetails, setAccountDetails] = useState<{
    username: string;
    genrePreferences: string[];
    city: string;
  } | null>(null);
  const [signedUrl, setSignedUrl] = useState<string>('');

  const {
    query: { data, error, isLoading, refetch },
    activate,
  } = useGenresQuery();
  const { delayedLoading } = useDelayedLoading(isLoading);

  useEffect(() => {
    if (data) {
      setCurrentError(null);
      setCurrentStep(SignUpSteps.COMPLETE_PROFILE);
    }
  }, [isLoading]);

  const renderStepContent = () => {
    if (delayedLoading) {
      return (
        <LoadingScreen
          mainText="Fetching content..."
          descriptionText="We are loading the data needed to continue."
        />
      );
    }

    if (error || currentError) {
      return (
        <ErrorScreen
          titleText="Oh no!"
          error={(error ?? currentError) as Error}
          retryable
          retryFn={async () => {
            setCurrentError(error);
            await refetch();
          }}
          retryButtonText="Try again"
        />
      );
    }

    switch (currentStep) {
      case SignUpSteps.PHONE_NUMBER:
        return (
          <SignUpPhoneNumberStep
            finalizePhoneNumber={(phoneNumber) => {
              setFinalPhoneNumber(phoneNumber);
              setCurrentStep(SignUpSteps.VERIFY);
            }}
          />
        );
      case SignUpSteps.VERIFY:
        return <VerifyOtpStep next={activate} finalizedPhoneNumber={finalPhoneNumber} />;
      case SignUpSteps.COMPLETE_PROFILE:
        return (
          <CompleteProfileStep
            submitAccountDetails={(data) => {
              setAccountDetails(data);
              setCurrentStep(SignUpSteps.BIO);
            }}
            genres={data?.genres ?? []}
          />
        );
      case SignUpSteps.BIO:
        return (
          <AddBioStep
            nextStep={(signedUrl) => {
              setSignedUrl(signedUrl);
              setCurrentStep(SignUpSteps.PFP);
            }}
            finalizedAccountInfo={accountDetails!}
          />
        );
      case SignUpSteps.PFP:
        return (
          <ProfilePictureUploadStep
            next={() => {
              router.push('/(tabs)/home');
            }}
            signedUrl={signedUrl}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={globalStyles.safeAreaView}>
      <SpotlightButton text="Back" onPress={() => router.back()} />
      {renderStepContent()}
    </SafeAreaView>
  );
}
