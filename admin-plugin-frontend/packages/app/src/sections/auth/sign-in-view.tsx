import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';

import { useRouter } from 'src/routes/hooks';

import { useAuth, useSignin } from 'src/services/auth';
import AnimatedText from 'src/layouts/components/animated-text';

import { Iconify } from 'src/components/iconify';

export function SignInView() {
  const router = useRouter();

  const signin = useSignin();
  const auth = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState('hello@gmail.com');
  const [password, setPassword] = useState('@demo1234');
  const [error, setError] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const handleSignIn = useCallback(() => {
    setError(null);    

    signin(
      { email, password },
      {
        onSuccess: () => {
          router.push('/');
        },
        onError: (err) => {
          setError('Email ou mot de passe incorrect');
          console.error(err);
        },
      }
    );
  }, [email, password, router, signin]);

  useEffect(() => {
    if (auth) {
      router.push('/');
    } else {
      setCheckingAuth(false); 
    }
  }, [auth, router]);

  if (checkingAuth) {
    return (
      <div>
        <AnimatedText text="CapstonAI..." duration={0} />
      </div>
    );
  }

  return (
    <>
      <Box
        sx={{
          gap: 1.5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          mb: 5,
        }}
      >
        <Typography variant="h5">Sign in</Typography>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          flexDirection: 'column',
        }}
      >
        <TextField
          fullWidth
          name="email"
          label="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          sx={{ mb: 3 }}
          slotProps={{
            inputLabel: { shrink: true },
          }}
        />

        <TextField
          fullWidth
          name="password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          sx={{ mb: 3 }}
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                    <Iconify icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        {error && (
          <Typography variant="body2" color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}

        <Button fullWidth size="large" color="inherit" variant="contained" onClick={handleSignIn}>
          Sign in
        </Button>
      </Box>
    </>
  );
}
