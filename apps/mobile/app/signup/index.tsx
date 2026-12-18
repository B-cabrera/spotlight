import { Screen } from '@/components/ui/screen';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { SignUpPhoneNumberStep } from '@/features/auth/SignUpPhoneNumberStep';
import { VerifyOtpStep } from '@/features/auth/VerifyOtpStep';
import { useGenresQuery } from '../../fetcher/queries/useGenresQuery';
import { useDelayedLoading } from '../../hooks/useDelayedLoading';
import { LoadingScreen } from '../../components/LoadingScreen';
import { ErrorScreen } from '../../components/ErrorScreen';
import CompleteProfileStep from './CompleteProfileStep';
import AddBioStep from './AddBioStep';
import ProfilePictureUploadStep from './ProfilePictureUploadStep';
import { useAuth } from '../../auth/AuthProvider';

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
  const [accountDetails, setAccountDetails] = useState<{
    username: string;
    genrePreferences: string[];
    city: string;
  } | null>(null);
  const [signedUrl, setSignedUrl] = useState<string>('');
  const { signIn } = useAuth();

  // /genres needs a signed-in user, so it can only load once the code is verified
  const isVerified = currentStep !== SignUpSteps.PHONE_NUMBER && currentStep !== SignUpSteps.VERIFY;
  const { data, error, isLoading, refetch } = useGenresQuery({ enabled: isVerified });
  const { delayedLoading } = useDelayedLoading(isLoading);

  const renderStepContent = () => {
    switch (currentStep) {
      case SignUpSteps.PHONE_NUMBER:
        return (
          <SignUpPhoneNumberStep
            defaultPhoneNumber={finalPhoneNumber}
            finalizePhoneNumber={(phoneNumber) => {
              setFinalPhoneNumber(phoneNumber);
              setCurrentStep(SignUpSteps.VERIFY);
            }}
          />
        );
      case SignUpSteps.VERIFY:
        return (
          <VerifyOtpStep
            next={() => setCurrentStep(SignUpSteps.COMPLETE_PROFILE)}
            phoneNumber={finalPhoneNumber}
          />
        );
      case SignUpSteps.COMPLETE_PROFILE:
        if (delayedLoading) {
          return (
            <LoadingScreen
              mainText="Fetching content..."
              descriptionText="We are loading the data needed to continue."
            />
          );
        }

        if (error) {
          return (
            <ErrorScreen
              titleText="Oh no!"
              error={error}
              retryable
              retryFn={async () => {
                await refetch();
              }}
              retryButtonText="Try again"
            />
          );
        }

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
        return <ProfilePictureUploadStep next={signIn} signedUrl={signedUrl} />;
      default:
        return null;
    }
  };

  return (
    <Screen>
      <Button
        onPress={() =>
          currentStep === SignUpSteps.VERIFY
            ? setCurrentStep(SignUpSteps.PHONE_NUMBER)
            : router.back()
        }
      >
        <Text>Back</Text>
      </Button>
      {renderStepContent()}
    </Screen>
  );
}
