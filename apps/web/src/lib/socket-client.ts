import { io, type Socket } from 'socket.io-client';
import { CONTROL_NAMESPACE } from '@lab/shared/events';
import { getRuntimeConfig } from './runtime-config';
import { useAuthStore } from '../stores/auth-store';

let socket: Socket | null = null;
let socketToken: string | null = null;

/** One shared /control connection for dashboards (design doc §4.1) —
 * deliberately independent of any LiveKit media connection. Automatically
 * refreshes auth credentials if the authenticated staff session changes. */
export function getControlSocket(): Socket {
  const token = useAuthStore.getState().accessToken;
  if (socket) {
    if (token !== socketToken) {
      socketToken = token;
      socket.auth = { token };
      if (socket.connected) {
        socket.disconnect().connect();
      } else {
        socket.connect();
      }
    }
    return socket;
  }
  const { serverUrl } = getRuntimeConfig();
  socketToken = token;
  socket = io(`${serverUrl}${CONTROL_NAMESPACE}`, {
    auth: { token },
    autoConnect: true,
    reconnection: true,
  });
  return socket;
}
