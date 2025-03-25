import { useMutation } from '@tanstack/react-query';
import { confirmPfpUpload } from '../fetches';

export const useConfirmProfilePictureMutation = (onSuccess: () => void) =>
  useMutation({
    mutationFn: confirmPfpUpload,
    onSuccess,
  });
