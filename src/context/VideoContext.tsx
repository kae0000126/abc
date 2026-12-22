import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UploadedVideoClip } from '../types';
import { useAuth } from './AuthContext';

interface UploadFileParams {
  file: File;
  title: string;
  topicId: string;
  description: string;
  uploaderName: string;
  tag: string;
  duration?: string;
  onProgress?: (percent: number) => void;
}

interface AddLinkParams {
  videoUrl: string;
  title: string;
  topicId: string;
  description: string;
  uploaderName: string;
  tag: string;
}

interface VideoContextType {
  videos: UploadedVideoClip[];
  isLoading: boolean;
  refreshVideos: () => Promise<void>;
  uploadFileVideo: (params: UploadFileParams) => Promise<{ success: boolean; video?: UploadedVideoClip; error?: string }>;
  addLinkVideo: (params: AddLinkParams) => Promise<{ success: boolean; video?: UploadedVideoClip; error?: string }>;
  deleteVideo: (id: string) => Promise<{ success: boolean; error?: string }>;
  getVideosByTopic: (topicId: string) => UploadedVideoClip[];
}

const VideoContext = createContext<VideoContextType | undefined>(undefined);

export const VideoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [videos, setVideos] = useState<UploadedVideoClip[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshVideos = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/videos');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.videos)) {
          setVideos(data.videos);
        }
      }
    } catch (err) {
      console.error('Failed to fetch uploaded videos:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshVideos();
  }, [refreshVideos]);

  const uploadFileVideo = useCallback(
    ({ file, title, topicId, description, uploaderName, tag, duration, onProgress }: UploadFileParams) => {
      return new Promise<{ success: boolean; video?: UploadedVideoClip; error?: string }>((resolve) => {
        const formData = new FormData();
        formData.append('video', file);
        formData.append('title', title);
        formData.append('topicId', topicId);
        formData.append('description', description);
        formData.append('uploaderName', uploaderName);
        formData.append('tag', tag);
        if (user?.id) formData.append('userId', user.id);
        if (duration) formData.append('duration', duration);

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/videos/upload', true);
        if (user?.id) {
          xhr.setRequestHeader('x-user-id', user.id);
        }

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && onProgress) {
            const percent = Math.round((event.loaded / event.total) * 100);
            onProgress(percent);
          }
        };

        xhr.onload = () => {
          try {
            const data = JSON.parse(xhr.responseText || '{}');
            if (xhr.status >= 200 && xhr.status < 300 && data.success && data.video) {
              setVideos((prev) => [data.video, ...prev]);
              resolve({ success: true, video: data.video });
            } else {
              resolve({ success: false, error: data.error || 'อัปโหลดคลิปไม่สำเร็จ' });
            }
          } catch {
            resolve({ success: false, error: 'เกิดข้อผิดพลาดในการตอบกลับจากเซิร์ฟเวอร์' });
          }
        };

        xhr.onerror = () => {
          resolve({ success: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่ออัปโหลดคลิปได้' });
        };

        xhr.send(formData);
      });
    },
    [user?.id]
  );

  const addLinkVideo = useCallback(
    async (params: AddLinkParams) => {
      try {
        const res = await fetch('/api/videos/link', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...params, userId: user?.id }),
        });
        const data = await res.json();
        if (res.ok && data.success && data.video) {
          setVideos((prev) => [data.video, ...prev]);
          return { success: true, video: data.video };
        }
        return { success: false, error: data.error || 'ไม่สามารถเพิ่มลิงก์คลิปได้' };
      } catch {
        return { success: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' };
      }
    },
    [user?.id]
  );

  const deleteVideo = useCallback(
    async (id: string) => {
      try {
        const url = user?.id
          ? `/api/videos/${encodeURIComponent(id)}?userId=${encodeURIComponent(user.id)}`
          : `/api/videos/${encodeURIComponent(id)}`;
        const res = await fetch(url, {
          method: 'DELETE',
          headers: user?.id ? { 'x-user-id': user.id } : {},
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setVideos((prev) => prev.filter((v) => v.id !== id));
          return { success: true };
        }
        return { success: false, error: data.error || 'ลบคลิปไม่สำเร็จ' };
      } catch {
        return { success: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' };
      }
    },
    [user?.id]
  );

  const getVideosByTopic = useCallback(
    (topicId: string) => videos.filter((v) => v.topicId === topicId),
    [videos]
  );

  return (
    <VideoContext.Provider
      value={{
        videos,
        isLoading,
        refreshVideos,
        uploadFileVideo,
        addLinkVideo,
        deleteVideo,
        getVideosByTopic,
      }}
    >
      {children}
    </VideoContext.Provider>
  );
};

export const useVideos = () => {
  const ctx = useContext(VideoContext);
  if (!ctx) {
    throw new Error('useVideos must be used within a VideoProvider');
  }
  return ctx;
};
