import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  // Customer
  user: User | null;
  loginUser: (token: string, user: User) => void;
  logoutUser: () => void;

  // Admin
  adminUser: User | null;
  loginAdmin: (token: string, user: User) => void;
  logoutAdmin: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

interface JwtPayload {
  exp?: number;
}

/* =====================================================
   JWT PAYLOAD
===================================================== */

const getTokenPayload = (
  token: string
): JwtPayload | null => {
  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      return null;
    }

    const payload = parts[1];

    const decoded = JSON.parse(
      atob(
        payload
          .replace(/-/g, "+")
          .replace(/_/g, "/")
      )
    );

    return decoded;
  } catch {
    return null;
  }
};

/* =====================================================
   CHECK TOKEN EXPIRED (or invalid)
===================================================== */

const isTokenExpired = (token: string) => {
  const payload = getTokenPayload(token);

  // Token ខូច (មិនមែន JWT) → ចាត់ទុកថាមិនមានសុពលភាព
  if (!payload) {
    return true;
  }

  if (!payload.exp) {
    return false;
  }

  return Date.now() >= payload.exp * 1000;
};

/* =====================================================
   GET SAVED CUSTOMER
===================================================== */

const getSavedCustomer = (): User | null => {
  try {
    const savedUser =
      localStorage.getItem("customer_user");

    const token =
      localStorage.getItem("customer_token");

    if (!savedUser || !token) {
      return null;
    }

    if (isTokenExpired(token)) {
      localStorage.removeItem("customer_token");
      localStorage.removeItem("customer_user");

      return null;
    }

    const parsedUser = JSON.parse(savedUser);

    if (!parsedUser?.id) {
      localStorage.removeItem("customer_token");
      localStorage.removeItem("customer_user");

      return null;
    }

    return parsedUser;
  } catch {
    localStorage.removeItem("customer_token");
    localStorage.removeItem("customer_user");

    return null;
  }
};

/* =====================================================
   GET SAVED ADMIN
===================================================== */

const getSavedAdmin = (): User | null => {
  try {
    const savedUser =
      localStorage.getItem("admin_user");

    const token =
      localStorage.getItem("admin_token");

    if (!savedUser || !token) {
      return null;
    }

    if (isTokenExpired(token)) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");

      return null;
    }

    const parsedUser = JSON.parse(savedUser);

    if (!parsedUser?.id) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");

      return null;
    }

    // Extra security check
    if (parsedUser.role !== "ADMIN") {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");

      return null;
    }

    return parsedUser;
  } catch {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");

    return null;
  }
};

/* =====================================================
   AUTH PROVIDER
===================================================== */

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  /* ===================================================
     CUSTOMER STATE
  =================================================== */

  const [user, setUser] =
    useState<User | null>(() => {
      return getSavedCustomer();
    });

  /* ===================================================
     ADMIN STATE
  =================================================== */

  const [adminUser, setAdminUser] =
    useState<User | null>(() => {
      return getSavedAdmin();
    });

  /* ===================================================
     CUSTOMER LOGIN
  =================================================== */

  const loginUser = (
    token: string,
    user: User
  ) => {
    localStorage.setItem(
      "customer_token",
      token
    );

    localStorage.setItem(
      "customer_user",
      JSON.stringify(user)
    );

    setUser(user);
  };

  /* ===================================================
     CUSTOMER LOGOUT
  =================================================== */

  const logoutUser = () => {
    localStorage.removeItem(
      "customer_token"
    );

    localStorage.removeItem(
      "customer_user"
    );

    setUser(null);
  };

  /* ===================================================
     ADMIN LOGIN
  =================================================== */

  const loginAdmin = (
    token: string,
    user: User
  ) => {
    // Security check
    if (user.role !== "ADMIN") {
      console.error(
        "Cannot create admin session: user is not ADMIN."
      );

      return;
    }

    localStorage.setItem(
      "admin_token",
      token
    );

    localStorage.setItem(
      "admin_user",
      JSON.stringify(user)
    );

    setAdminUser(user);
  };

  /* ===================================================
     ADMIN LOGOUT
  =================================================== */

  const logoutAdmin = () => {
    localStorage.removeItem(
      "admin_token"
    );

    localStorage.removeItem(
      "admin_user"
    );

    setAdminUser(null);
  };

  /* ===================================================
     RESTORE CUSTOMER SESSION
  =================================================== */

  useEffect(() => {
    const token =
      localStorage.getItem(
        "customer_token"
      );

    const savedUser =
      localStorage.getItem(
        "customer_user"
      );

    if (!token || !savedUser) {
      setUser(null);
      return;
    }

    if (isTokenExpired(token)) {
      logoutUser();
      return;
    }

    try {
      const parsedUser =
        JSON.parse(savedUser);

      if (parsedUser?.id) {
        setUser(parsedUser);
      } else {
        logoutUser();
      }
    } catch {
      logoutUser();
    }
  }, []);

  /* ===================================================
     RESTORE ADMIN SESSION
  =================================================== */

  useEffect(() => {
    const token =
      localStorage.getItem(
        "admin_token"
      );

    const savedUser =
      localStorage.getItem(
        "admin_user"
      );

    if (!token || !savedUser) {
      setAdminUser(null);
      return;
    }

    if (isTokenExpired(token)) {
      logoutAdmin();
      return;
    }

    try {
      const parsedUser =
        JSON.parse(savedUser);

      if (
        parsedUser?.id &&
        parsedUser?.role === "ADMIN"
      ) {
        setAdminUser(parsedUser);
      } else {
        logoutAdmin();
      }
    } catch {
      logoutAdmin();
    }
  }, []);

  /* ===================================================
     AUTO LOGOUT CUSTOMER
  =================================================== */

  useEffect(() => {
    const token =
      localStorage.getItem(
        "customer_token"
      );

    if (!token) {
      return;
    }

    const payload =
      getTokenPayload(token);

    if (!payload?.exp) {
      return;
    }

    const expiresIn =
      payload.exp * 1000 -
      Date.now();

    if (expiresIn <= 0) {
      logoutUser();
      return;
    }

    const timer =
      window.setTimeout(() => {
        logoutUser();
      }, expiresIn);

    return () => {
      window.clearTimeout(timer);
    };
  }, [user]);

  /* ===================================================
     AUTO LOGOUT ADMIN
  =================================================== */

  useEffect(() => {
    const token =
      localStorage.getItem(
        "admin_token"
      );

    if (!token) {
      return;
    }

    const payload =
      getTokenPayload(token);

    if (!payload?.exp) {
      return;
    }

    const expiresIn =
      payload.exp * 1000 -
      Date.now();

    if (expiresIn <= 0) {
      logoutAdmin();
      return;
    }

    const timer =
      window.setTimeout(() => {
        logoutAdmin();
      }, expiresIn);

    return () => {
      window.clearTimeout(timer);
    };
  }, [adminUser]);

  /* ===================================================
     PROVIDER
  =================================================== */

  return (
    <AuthContext.Provider
      value={{
        // Customer
        user,
        loginUser,
        logoutUser,

        // Admin
        adminUser,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* =====================================================
   USE AUTH
===================================================== */

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}