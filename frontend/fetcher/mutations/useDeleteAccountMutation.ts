import { useMutation } from '@tanstack/react-query';
import { deleteAccount } from '../fetches';

export const useDeleteAccountMutation = () => useMutation({ mutationFn: deleteAccount });
