import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { t as translate } from 'i18next';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui';
import { api } from '@/shared/api';
import type { FileTreeImageSelection } from '@/shared/types';

type ImageViewerProps = {
  file: FileTreeImageSelection;
  onClose: () => void;
};

/** Rendered by FileTree to preview an image file picked in the tree. */
export default function ImageViewer({ file, onClose }: ImageViewerProps) {
  const { t } = useTranslation();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let objectUrl: string | null = null;
    const controller = new AbortController();

    const loadImage = async () => {
      try {
        setLoading(true);
        setError(null);
        setImageUrl(null);

        const response = await api.readFileBlob(file.projectId, file.path, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);
        setImageUrl(objectUrl);
      } catch (loadError: unknown) {
        if (loadError instanceof Error && loadError.name === 'AbortError') {
          return;
        }
        console.error('Error loading image:', loadError);
        setError(translate('fileTree.imageLoadFailed', 'Unable to load image'));
      } finally {
        setLoading(false);
      }
    };

    loadImage();

    return () => {
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [file.projectId, file.path]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="mx-4 max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-lg bg-white shadow-xl dark:bg-gray-800 max-md:mx-0 max-md:flex max-md:h-full max-md:max-h-none max-md:flex-col max-md:rounded-none max-md:bg-background max-md:shadow-none max-md:dark:bg-background">
        <div className="flex items-center justify-between border-b p-4 max-md:min-h-14 max-md:flex-row-reverse max-md:justify-end max-md:gap-1 max-md:border-foreground/[0.08] max-md:py-0 max-md:pl-1 max-md:pr-4 max-md:pt-[env(safe-area-inset-top)]">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white max-md:min-w-0 max-md:truncate max-md:text-[17px] max-md:text-foreground">{file.name}</h3>
          <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0 max-md:h-11 max-md:w-11 max-md:rounded-full max-md:active:bg-foreground/10 max-md:[&_svg]:h-[22px] max-md:[&_svg]:w-[22px]">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex min-h-[400px] items-center justify-center bg-gray-50 p-4 dark:bg-gray-900 max-md:min-h-0 max-md:flex-1 max-md:bg-background max-md:dark:bg-background">
          {loading && (
            <div className="text-center text-gray-500 dark:text-gray-400">
              <p>{t('fileTree.imageLoading', 'Loading image...')}</p>
            </div>
          )}
          {!loading && imageUrl && (
            <img
              src={imageUrl}
              alt={file.name}
              className="max-h-[70vh] max-w-full rounded-lg object-contain shadow-md max-md:max-h-full max-md:shadow-none"
            />
          )}
          {!loading && !imageUrl && (
            <div className="text-center text-gray-500 dark:text-gray-400">
              <p>{error || t('fileTree.imageLoadFailed', 'Unable to load image')}</p>
              <p className="mt-2 break-all text-sm">{file.path}</p>
            </div>
          )}
        </div>

        <div className="border-t bg-gray-50 p-4 dark:bg-gray-800 max-md:border-foreground/[0.08] max-md:bg-background max-md:px-4 max-md:pb-[calc(env(safe-area-inset-bottom)+1rem)] max-md:dark:bg-background">
          <p className="text-sm text-gray-600 dark:text-gray-400 max-md:break-all max-md:text-[13px] max-md:text-muted-foreground">{file.path}</p>
        </div>
      </div>
    </div>
  );
}
