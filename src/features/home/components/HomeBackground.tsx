import loginBackground from '@/assets/auth/login-background.png'

export function HomeBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <img
        src={loginBackground}
        alt=""
        className="h-full w-full object-cover object-center"
      />
    </div>
  )
}
