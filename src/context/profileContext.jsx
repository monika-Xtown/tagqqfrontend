import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./authContext";
import { profileService } from "../services/EndUserService";

const ProfileContext = createContext();

export const ProfileProvider = ({ children }) => {
  const { auth } = useAuth();
  const user_id = auth?.profile?.user?.id;
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasPromptedProfile, setHasPromptedProfile] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user_id) {
        setProfile(null);
        setLoading(false);
        return;
      }
      try {
        const params = { docs_name: "Profile", user_id };
        const response = await profileService.getProfile(params);
        console.log("User PRofile data response:" , response)
        if (response.status === 200 && response.data?.data?.data?.length > 0) {
          setProfile(response.data.data.data[0]);
          console.log("User PRofile data response:" , profile);
          setHasPromptedProfile(true);
          setLoading(true);
        } else {
          setProfile(null);
        }
      } catch (error) {
        console.error("Failed to fetch profile:", error);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user_id]);

  useEffect(() => {
    if (!auth) {
      setProfile(null);
      setHasPromptedProfile(false);
    }
  }, [auth]);

  const contextValue = {
    profile,
    setProfile,
    loading,
    hasPromptedProfile,
    setHasPromptedProfile,
  };

  return (
    <ProfileContext.Provider value={contextValue}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
};
