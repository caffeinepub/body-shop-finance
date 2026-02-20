import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader2, Upload, X, Image as ImageIcon } from 'lucide-react';
import { Category, Transaction, ExternalBlob } from '../backend';
import { categoryLabels, allCategories } from '../types/categories';
import { format } from 'date-fns';
import { timeToDate } from '../utils/currencyFormat';

interface TransactionFormProps {
  onSubmit: (data: {
    amount: number;
    category: Category;
    description: string;
    date: Date;
    beforePhoto?: ExternalBlob | null;
    afterPhoto?: ExternalBlob | null;
  }) => Promise<void>;
  isSubmitting: boolean;
  initialData?: Transaction;
  onCancel?: () => void;
}

export default function TransactionForm({ onSubmit, isSubmitting, initialData, onCancel }: TransactionFormProps) {
  const [amount, setAmount] = useState(initialData?.amount.toString() || '');
  const [category, setCategory] = useState<Category | ''>(initialData?.category || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [date, setDate] = useState<Date>(initialData ? timeToDate(initialData.date) : new Date());
  const [beforePhotoFile, setBeforePhotoFile] = useState<File | null>(null);
  const [afterPhotoFile, setAfterPhotoFile] = useState<File | null>(null);
  const [beforePhotoPreview, setBeforePhotoPreview] = useState<string | null>(
    initialData?.beforePhoto ? initialData.beforePhoto.getDirectURL() : null
  );
  const [afterPhotoPreview, setAfterPhotoPreview] = useState<string | null>(
    initialData?.afterPhoto ? initialData.afterPhoto.getDirectURL() : null
  );
  const [uploadProgress, setUploadProgress] = useState<{ before: number; after: number }>({ before: 0, after: 0 });

  const handleFileChange = (type: 'before' | 'after', file: File | null) => {
    if (!file) {
      if (type === 'before') {
        setBeforePhotoFile(null);
        setBeforePhotoPreview(null);
      } else {
        setAfterPhotoFile(null);
        setAfterPhotoPreview(null);
      }
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (JPEG, PNG, WebP)');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    if (type === 'before') {
      setBeforePhotoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setBeforePhotoPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setAfterPhotoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setAfterPhotoPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) return;

    let beforePhotoBlob: ExternalBlob | null = null;
    let afterPhotoBlob: ExternalBlob | null = null;

    // Convert files to ExternalBlob
    if (beforePhotoFile) {
      const arrayBuffer = await beforePhotoFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      beforePhotoBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress((prev) => ({ ...prev, before: percentage }));
      });
    } else if (initialData?.beforePhoto) {
      beforePhotoBlob = initialData.beforePhoto;
    }

    if (afterPhotoFile) {
      const arrayBuffer = await afterPhotoFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      afterPhotoBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress((prev) => ({ ...prev, after: percentage }));
      });
    } else if (initialData?.afterPhoto) {
      afterPhotoBlob = initialData.afterPhoto;
    }

    await onSubmit({
      amount: parseFloat(amount),
      category,
      description,
      date,
      beforePhoto: beforePhotoBlob,
      afterPhoto: afterPhotoBlob,
    });

    if (!initialData) {
      // Reset form only if adding new transaction
      setAmount('');
      setCategory('');
      setDescription('');
      setDate(new Date());
      setBeforePhotoFile(null);
      setAfterPhotoFile(null);
      setBeforePhotoPreview(null);
      setAfterPhotoPreview(null);
      setUploadProgress({ before: 0, after: 0 });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount ($)</Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={(value) => setCategory(value as Category)} disabled={isSubmitting}>
            <SelectTrigger id="category">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {allCategories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {categoryLabels[cat]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="date">Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              id="date"
              variant="outline"
              className="w-full justify-start text-left font-normal"
              disabled={isSubmitting}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, 'PPP') : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus />
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Enter transaction details..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          disabled={isSubmitting}
          rows={3}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="before-photo">Before Photo (Optional)</Label>
          <div className="space-y-2">
            {beforePhotoPreview ? (
              <div className="relative">
                <img
                  src={beforePhotoPreview}
                  alt="Before"
                  className="w-full h-40 object-cover rounded-md border"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={() => handleFileChange('before', null)}
                  disabled={isSubmitting}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label
                htmlFor="before-photo"
                className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-md cursor-pointer hover:bg-secondary/50 transition-colors"
              >
                <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Click to upload</span>
                <Input
                  id="before-photo"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange('before', e.target.files?.[0] || null)}
                  disabled={isSubmitting}
                />
              </label>
            )}
            {uploadProgress.before > 0 && uploadProgress.before < 100 && (
              <div className="text-xs text-muted-foreground">Uploading: {uploadProgress.before}%</div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="after-photo">After Photo (Optional)</Label>
          <div className="space-y-2">
            {afterPhotoPreview ? (
              <div className="relative">
                <img
                  src={afterPhotoPreview}
                  alt="After"
                  className="w-full h-40 object-cover rounded-md border"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={() => handleFileChange('after', null)}
                  disabled={isSubmitting}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label
                htmlFor="after-photo"
                className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-md cursor-pointer hover:bg-secondary/50 transition-colors"
              >
                <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Click to upload</span>
                <Input
                  id="after-photo"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange('after', e.target.files?.[0] || null)}
                  disabled={isSubmitting}
                />
              </label>
            )}
            {uploadProgress.after > 0 && uploadProgress.after < 100 && (
              <div className="text-xs text-muted-foreground">Uploading: {uploadProgress.after}%</div>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting || !category} className="flex-1">
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {initialData ? 'Update Transaction' : 'Add Transaction'}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
