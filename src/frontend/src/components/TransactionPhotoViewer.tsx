import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Image as ImageIcon, Loader2 } from 'lucide-react';
import { useGetTransactionPhotos } from '../hooks/useQueries';

interface TransactionPhotoViewerProps {
  transactionId: bigint;
}

export default function TransactionPhotoViewer({ transactionId }: TransactionPhotoViewerProps) {
  const { data: photos, isLoading } = useGetTransactionPhotos(transactionId);

  const [beforePhoto, afterPhoto] = photos || [null, null];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!beforePhoto && !afterPhoto) {
    return (
      <div className="text-center py-4 text-muted-foreground">
        <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No photos attached</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {beforePhoto && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Before</CardTitle>
          </CardHeader>
          <CardContent>
            <Dialog>
              <DialogTrigger asChild>
                <button className="w-full">
                  <img
                    src={beforePhoto.getDirectURL()}
                    alt="Before"
                    className="w-full h-48 object-cover rounded-md border hover:opacity-90 transition-opacity cursor-pointer"
                  />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Before Photo</DialogTitle>
                </DialogHeader>
                <img
                  src={beforePhoto.getDirectURL()}
                  alt="Before"
                  className="w-full h-auto rounded-md"
                />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}

      {afterPhoto && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">After</CardTitle>
          </CardHeader>
          <CardContent>
            <Dialog>
              <DialogTrigger asChild>
                <button className="w-full">
                  <img
                    src={afterPhoto.getDirectURL()}
                    alt="After"
                    className="w-full h-48 object-cover rounded-md border hover:opacity-90 transition-opacity cursor-pointer"
                  />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>After Photo</DialogTitle>
                </DialogHeader>
                <img
                  src={afterPhoto.getDirectURL()}
                  alt="After"
                  className="w-full h-auto rounded-md"
                />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
