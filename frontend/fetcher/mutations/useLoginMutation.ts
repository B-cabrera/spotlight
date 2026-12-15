import { useMutation } from '@tanstack/react-query';
import { login } from '../fetches';

export const useLoginMutation = () => useMutation({ mutationFn: login });
