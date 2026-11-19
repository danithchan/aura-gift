import api from "./axios";

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const changeAdminPassword = async (
  data: ChangePasswordData
) => {
  const response = await api.put(
    "/password/change",
    data
  );

  return response.data;
};
