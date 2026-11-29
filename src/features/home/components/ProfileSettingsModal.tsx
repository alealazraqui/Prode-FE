import { Lock, User } from 'lucide-react'

import { useState, type FormEvent } from 'react'



import { USER_MESSAGES } from '@/features/user/constants/user.constants'
import { useUpdateCurrentUser } from '@/features/user/hooks/useUpdateCurrentUser'

import type { CurrentUser } from '@/features/user/types/user.types'

import { Button } from '@/shared/components/ui/button'

import {

  Dialog,

  DialogContent,

  DialogDescription,

  DialogFooter,

  DialogHeader,

  DialogTitle,

} from '@/shared/components/ui/dialog'

import { Input } from '@/shared/components/ui/input'

import { Label } from '@/shared/components/ui/label'


type ProfileSettingsModalProps = {

  open: boolean

  onOpenChange: (open: boolean) => void

  user: CurrentUser

}



function ProfileSettingsForm({

  user,

  onOpenChange,

}: {

  user: CurrentUser

  onOpenChange: (open: boolean) => void

}) {

  const [alias, setAlias] = useState(user.alias)

  const [password, setPassword] = useState('')

  const { mutate, isPending, error, reset } = useUpdateCurrentUser()



  const errorMessage =

    error instanceof Error ? error.message : error ? USER_MESSAGES.UPDATE_ERROR : null



  function handleCancel() {

    reset()

    onOpenChange(false)

  }



  function handleSubmit(event: FormEvent<HTMLFormElement>) {

    event.preventDefault()

    reset()



    mutate(

      { alias, password },

      {

        onSuccess: (_data, variables) => {

          if (!variables.password?.trim()) {

            onOpenChange(false)

          }

        },

      },

    )

  }



  return (

    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>

          <div className="space-y-2">

            <Label className="text-sm font-semibold text-accent" htmlFor="profile-alias">

              Alias

            </Label>

            <div className="relative">

              <User

                aria-hidden

                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"

              />

              <Input

                autoComplete="nickname"

                className="h-11 rounded-xl border-white/10 bg-black/40 pl-10 text-foreground placeholder:text-muted-foreground/70 transition-all duration-200 focus-visible:scale-[1.02] focus-visible:ring-2 focus-visible:ring-accent/50"

                disabled={isPending}

                id="profile-alias"

                name="alias"

                onChange={(event) => setAlias(event.target.value)}

                placeholder="Tu alias"

                required

                value={alias}

              />

            </div>

          </div>



          <div className="space-y-2">

            <Label className="text-sm font-semibold text-primary" htmlFor="profile-password">

              Contraseña

            </Label>

            <div className="relative">

              <Lock

                aria-hidden

                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"

              />

              <Input

                autoComplete="off"

                className="h-11 rounded-xl border-white/10 bg-black/40 pl-10 text-foreground placeholder:text-muted-foreground/70 transition-all duration-200 focus-visible:scale-[1.02] focus-visible:ring-2 focus-visible:ring-primary/50"

                disabled={isPending}

                id="profile-password"

                name="password"

                onChange={(event) => setPassword(event.target.value)}

                placeholder="Nueva contraseña (opcional)"

                type="text"

                value={password}

              />

            </div>

          </div>



          {errorMessage ? (

            <p className="text-sm text-destructive" role="alert">

              {errorMessage}

            </p>

          ) : null}



          <DialogFooter className="gap-2 sm:gap-2">

            <Button

              className="h-11 rounded-xl border-white/10 bg-transparent text-foreground hover:bg-white/10"

              disabled={isPending}

              onClick={handleCancel}

              type="button"

              variant="outline"

            >

              Cancelar

            </Button>

            <Button

              className="h-11 rounded-xl border-0 bg-gradient-to-r from-accent to-primary font-bold text-primary-foreground shadow-[0_8px_32px_rgba(34,197,94,0.25)] hover:opacity-90 disabled:opacity-60"

              disabled={isPending}

              type="submit"

            >

              {isPending ? 'Guardando...' : 'Guardar'}

            </Button>

          </DialogFooter>

    </form>

  )

}



export function ProfileSettingsModal({ open, onOpenChange, user }: ProfileSettingsModalProps) {

  return (

    <Dialog open={open} onOpenChange={onOpenChange}>

      <DialogContent aria-describedby="profile-settings-description">

        <DialogHeader>

          <DialogTitle className="text-xl font-bold">Editar usuario</DialogTitle>

          <DialogDescription id="profile-settings-description">

            Editá tu alias y contraseña.

          </DialogDescription>

        </DialogHeader>



        {open ? <ProfileSettingsForm key={user.alias} user={user} onOpenChange={onOpenChange} /> : null}

      </DialogContent>

    </Dialog>

  )

}

