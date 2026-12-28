'use client'

import { Trash2, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { FileTrigger } from 'react-aria-components'

import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { formatNumber } from '@/lib/format'

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_BYTES = 2 * 1024 * 1024
const MAX_MEGABYTES = MAX_BYTES / (1024 * 1024)

export interface AvatarFieldProps {
  /** Used for the initials shown while there is no photo. */
  name: string
  initialSrc: string | null
}

/** Photo row: preview, upload and remove. Checks type and size before showing the preview. */
export function AvatarField({ name, initialSrc }: AvatarFieldProps) {
  const [src, setSrc] = useState(initialSrc)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (src?.startsWith('blob:')) URL.revokeObjectURL(src)
    }
  }, [src])

  function handleSelect(files: FileList | null) {
    const file = files?.[0]
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Choose a PNG, JPG or WebP image.')
      return
    }
    if (file.size > MAX_BYTES) {
      setError(`That image is larger than ${formatNumber(MAX_MEGABYTES)} MB. Choose a smaller one.`)
      return
    }
    setError(null)
    setSrc(URL.createObjectURL(file))
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name={name} src={src} size={64} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <FileTrigger acceptedFileTypes={ACCEPTED_TYPES} onSelect={handleSelect}>
            <Button variant="secondary" size="sm">
              <Upload aria-hidden="true" strokeWidth={1.5} />
              Upload photo
            </Button>
          </FileTrigger>
          {src ? (
            <Button
              variant="ghost"
              size="sm"
              onPress={() => {
                setSrc(null)
                setError(null)
              }}
            >
              <Trash2 aria-hidden="true" strokeWidth={1.5} />
              Remove
            </Button>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="mt-2 text-xs leading-4 text-danger">
            {error}
          </p>
        ) : (
          <p className="mt-2 text-xs leading-4 text-fg-subtle">
            PNG, JPG or WebP, up to {formatNumber(MAX_MEGABYTES)}&nbsp;MB.
          </p>
        )}
      </div>
    </div>
  )
}
