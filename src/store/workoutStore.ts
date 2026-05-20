import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';

import { supabase } from '../lib/supabase';