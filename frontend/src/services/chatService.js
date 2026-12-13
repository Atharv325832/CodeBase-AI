import API from "./api";

export const askRepositoryQuestion = async (repositoryId, query) => {
  const response = await API.post(
    `/repository-files/${repositoryId}/ask`,
    { query }
  );

  return response.data;
};