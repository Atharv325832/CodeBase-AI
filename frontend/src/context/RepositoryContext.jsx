import { createContext, useContext, useState, useEffect, } from "react";

import API from "../services/api";
import { useAuth } from "./AuthContext";

const RepositoryContext = createContext();

export const RepositoryProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();

  const [repositories, setRepositories] = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = user?._id || user?.id;

  useEffect(() => {
    if (authLoading) return;

    if (!userId) {
      setRepositories([]);
      setLoading(false);
      return;
    }

    const fetchRepositories = async () => {
      setLoading(true);

      try {
        const response = await API.get("/repositories");

        setRepositories(response.data.repositories);
      } catch (error) {
        console.error(
          "Fetch repositories error:",
          error.response?.data || error.message
        );

        setRepositories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRepositories();
  }, [userId, authLoading]);

  const connectRepository = async (url) => {
    const response = await API.post("/repositories/connect", { url });

    setRepositories((prev) => [
      response.data.repository,
      ...prev,
    ]);

    return response.data.repository;
  };

  const getRepositoryFiles = async (repositoryId) => {
    const response = await API.get(
      `/repository-files/${repositoryId}/files`
    );

    return response.data.files;
  };

  const indexRepositoryFiles = async (repositoryId) => {
    const response = await API.post(
      `/repository-files/${repositoryId}/files`
    );

    return response.data;
  };

  return (
    <RepositoryContext.Provider
      value={{
        repositories,
        loading,
        connectRepository,
        getRepositoryFiles,
        indexRepositoryFiles,
      }}
    >
      {children}
    </RepositoryContext.Provider>
  );
};

export const useRepositories = () => useContext(RepositoryContext);
