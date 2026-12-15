import path from 'path';

export const BUCKET_NAME = 'spotlight_assets';

const PROFILE_DIR_PREFIX = 'pfp';
const CURRENT_PFP_FILE_NAME = 'current';
const SNIPPETS_DIR_PREFIX = 'snippets';

export const getProfilePicUploadPath = (userId: string) => {
  return path.join(userId, PROFILE_DIR_PREFIX, CURRENT_PFP_FILE_NAME);
};

export const getSnippetUploadPath = (fileName: string) => {
  return path.join(SNIPPETS_DIR_PREFIX, fileName);
};
