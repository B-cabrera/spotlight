import { useMutation } from '@tanstack/react-query';
import { editUserProfile } from '../fetches';

export const useEditProfileMutation = (onSuccess: () => void) =>
  useMutation({
    mutationFn: editUserProfile,
    onSuccess: onSuccess,
  });
