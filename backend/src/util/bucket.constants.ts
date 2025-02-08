import path from 'path';

export const BUCKET_NAME = 'spotlight_assets';

const PROFILE_DIR_PREFIX = 'pfp';
const SNIPPETS_DIR_PREFIX = 'snippets';

export const getProfilePicUploadPath = (fileName: string) => {
  return path.join(PROFILE_DIR_PREFIX, fileName);
};

export const getSnippetUploadPath = (fileName: string) => {
  return path.join(SNIPPETS_DIR_PREFIX, fileName);
};
