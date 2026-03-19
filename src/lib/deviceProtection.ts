import { supabase } from './supabase';
import { detectDevice } from './deviceDetector';

export interface DeviceCheckResult {
  deviceChanged: boolean;
  previousDevice: string | null;
  currentDevice: string;
}

export async function checkAndUpdateDevice(userId: string): Promise<DeviceCheckResult> {
  const currentDevice = detectDevice();

  const { data: profile } = await supabase
    .from('profiles')
    .select('last_device')
    .eq('id', userId)
    .maybeSingle();

  const previousDevice = profile?.last_device || null;
  const deviceChanged = previousDevice !== null && previousDevice !== currentDevice;

  if (deviceChanged) {
    await supabase.auth.admin.signOut(userId);
  }

  await supabase
    .from('profiles')
    .update({ last_device: currentDevice })
    .eq('id', userId);

  return {
    deviceChanged,
    previousDevice,
    currentDevice,
  };
}
