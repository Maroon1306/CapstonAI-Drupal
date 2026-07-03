import Cookies from 'js-cookie';
import { useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';

const API_URL = import.meta.env.VITE_API_URL;

interface ICredentials {
  email: string;
  password: string;
}

interface JwtPayload {
  exp: number;
  [key: string]: any;
}

export const useSignin = () => {
  const signin = useCallback(
    async (
      credentials: ICredentials,
      options?: {
        onSuccess?: (data: { accessToken: string }) => void;
        onError?: (error: any) => void;
      }
    ) => {
      const { onSuccess, onError } = options || {};
      console.log({ API_URL });
      try {
        const response = await fetch(`${API_URL}/auth/signin`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(credentials),
        });

        if (!response.ok) {
          const errorData = await response.json();
          if (onError) onError(errorData);
          return;
        }

        const data = await response.json();
        if (data.accessToken) {
          Cookies.set('auth', JSON.stringify(data));
          if (onSuccess) onSuccess(data);
        }
      } catch (err) {
        if (onError) onError(err);
      }
    },
    []
  );

  return signin;
};

export const useSignout = () => {
  const signout = useCallback(() => {
    Cookies.remove('auth');
  }, []);

  return signout;
};

// export const useAuth = () => {
//   const raw = Cookies.get('auth');
//   return raw ? JSON.parse(raw) : null;
// };

export const useAuth = () => {
  const raw = Cookies.get('auth');
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    const decoded: JwtPayload = jwtDecode(parsed.accessToken);

    // Vérifie si le token est expiré (exp est en secondes, Date.now() en ms)
    if (decoded.exp * 1000 < Date.now()) {
      Cookies.remove('auth'); // facultatif, mais conseillé
      return null;
    }

    return parsed;
  } catch (err) {
    console.error('Erreur de décodage du token :', err);
    Cookies.remove('auth'); // en cas de token invalide
    return null;
  }
};
