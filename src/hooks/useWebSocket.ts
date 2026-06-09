import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { WS_URL } from '@/api/client';
import { dashboardKeys } from '@/api/dashboard';
import { sessionKeys } from '@/api/sessions';
import { crashKeys } from '@/api/crashes';
import { projectKeys } from '@/api/projects';
import { workerKeys } from '@/api/workers';
import type {
  Crash,
  Dashboard,
  Session,
  SessionCompletedEvent,
  SessionFailedEvent,
  SessionUpdatedEvent,
  WebSocketMessage,
} from '@/api/types';

const RECONNECT_DELAY_MS = 3000;

export const useWebSocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const handleMessage = (message: WebSocketMessage) => {
      const client = queryClient;

      switch (message.type) {
        case 'session_created':
        case 'project_created': {
          void client.invalidateQueries({ queryKey: dashboardKeys.all });
          void client.invalidateQueries({ queryKey: sessionKeys.all });
          void client.invalidateQueries({ queryKey: projectKeys.all });
          break;
        }

        case 'session_updated': {
          const data = message.data as SessionUpdatedEvent;

          client.setQueryData<Dashboard>(dashboardKeys.all, (current) => {
            if (!current?.current_session || current.current_session.id !== data.session_id) {
              return current;
            }

            return {
              ...current,
              current_session: {
                ...current.current_session,
                status: data.status,
                corpus_size: data.corpus_size,
                crashes_count: data.crashes_count,
                executions: data.executions,
                exec_per_sec: data.exec_per_sec,
              },
            };
          });

          client.setQueryData<Session>(sessionKeys.detail(data.session_id), (current) =>
            current
              ? {
                  ...current,
                  status: data.status,
                  corpus_size: data.corpus_size,
                  crashes_count: data.crashes_count,
                  executions: data.executions,
                  exec_per_sec: data.exec_per_sec,
                }
              : current,
          );

          void client.invalidateQueries({ queryKey: sessionKeys.all, exact: false }, { cancelRefetch: false });
          void client.invalidateQueries({ queryKey: workerKeys.bySession(data.session_id) });
          break;
        }

        case 'session_completed':
        case 'session_failed': {
          const data = message.data as SessionCompletedEvent | SessionFailedEvent;
          void client.invalidateQueries({ queryKey: dashboardKeys.all });
          void client.invalidateQueries({ queryKey: sessionKeys.all, exact: false });
          void client.invalidateQueries({ queryKey: sessionKeys.detail(data.session_id) });
          break;
        }

        case 'crash_created': {
          const crash = message.data as Crash;

          client.setQueryData<Dashboard>(dashboardKeys.all, (current) =>
            current
              ? {
                  ...current,
                  recent_crashes: [crash, ...current.recent_crashes].slice(0, 10),
                }
              : current,
          );

          void client.invalidateQueries({ queryKey: dashboardKeys.all });
          void client.invalidateQueries({ queryKey: crashKeys.all, exact: false });
          void client.invalidateQueries({ queryKey: sessionKeys.crashes(crash.session_id) });
          void client.invalidateQueries({ queryKey: sessionKeys.detail(crash.session_id) });
          break;
        }

        case 'dashboard_updated': {
          void client.invalidateQueries({ queryKey: dashboardKeys.all });
          break;
        }

        default:
          break;
      }
    };

    const connect = () => {
      if (cancelled) {
        return;
      }

      socket = new WebSocket(WS_URL);

      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data as string) as WebSocketMessage;
          handleMessage(message);
        } catch {
          // ignore malformed payloads
        }
      };

      socket.onclose = () => {
        if (!cancelled) {
          reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
        }
      };

      socket.onerror = () => {
        socket?.close();
      };
    };

    connect();

    return () => {
      cancelled = true;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      socket?.close();
    };
  }, [queryClient]);
};
