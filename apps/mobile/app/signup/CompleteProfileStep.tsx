import { Keyboard, KeyboardAvoidingView, Text, View } from 'react-native';
import styles from './styles';
import { LabeledTextInput } from '../../components/LabeledTextInput';
import { useEffect, useState } from 'react';
import { MultiSelectChipsInput } from '../../components/MultiSelectChipsInput';
import { SpotlightButton } from '../../components/SpotlightButton';
import { completeProfileSchema } from '../../../../validation/user.schema';
import { ValidationError } from '../../../../validation/common';

const { commonStyles } = styles;
type CompleteProfileStepProps = {
  genres: string[];
  submitAccountDetails: (data: {
    username: string;
    genrePreferences: string[];
    city: string;
  }) => void;
};
export default function CompleteProfileStep({
  genres,
  submitAccountDetails,
}: CompleteProfileStepProps) {
  const [username, setUsername] = useState('');
  const [city, setCity] = useState('');
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [genrePreferences, setGenrePreferences] = useState<string[]>([]);
  const [usernameErrorMessage, setUsernameErrorMessage] = useState('');
  const [cityErrorMessage, setCityErrorMessage] = useState('');

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardWillShow', () =>
      setIsKeyboardVisible(true)
    );
    const hideSubscription = Keyboard.addListener('keyboardWillHide', () =>
      setIsKeyboardVisible(false)
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return (
    <KeyboardAvoidingView behavior="padding" style={[commonStyles.rootView, { gap: 0 }]}>
      <View style={[commonStyles.upperTextView, { gap: '10%' }]}>
        <Text style={commonStyles.titleText}>Nice! Who are you?</Text>
        <Text style={commonStyles.descriptionText}>You are now verified. Introduce yourself.</Text>
      </View>

      <View style={{ gap: '10%' }}>
        <LabeledTextInput
          label="What should we call you?"
          maxLength={30}
          onTextChange={setUsername}
          errorMessage={usernameErrorMessage}
        />
        <MultiSelectChipsInput
          items={genres.map((genre) => {
            return { value: genre };
          })}
          placeholderText="What are your preferred genres?"
          showSelectedItems={!isKeyboardVisible}
          onItemSelect={setGenrePreferences}
          selectedItems={genrePreferences}
        />
        <LabeledTextInput
          label="Rep your city! Where are you from?"
          maxLength={30}
          onTextChange={setCity}
          errorMessage={cityErrorMessage}
        />
      </View>
      <SpotlightButton
        disabled={!username || genrePreferences.length == 0 || !city}
        text="Continue"
        style={commonStyles.buttonStyle}
        textStyle={commonStyles.buttonTextStyle}
        onPress={() => {
          setUsernameErrorMessage('');
          setCityErrorMessage('');

          const validationResult = completeProfileSchema.safeParse({
            username,
            genrePreferences,
            city,
          });

          if (!validationResult.success) {
            handleValidationError(validationResult.error);
            return;
          }

          submitAccountDetails({ username, genrePreferences, city });
        }}
      />
    </KeyboardAvoidingView>
  );

  function handleValidationError(error: ValidationError) {
    error.errors.forEach((err) => {
      if (err.path.includes('username')) {
        setUsernameErrorMessage(err.message);
      }

      if (err.path.includes('city')) {
        setCityErrorMessage(err.message);
      }
    });
  }
}
