import { ref, computed, type Ref } from 'vue'
import type { RegistrationFormData, Track } from '@/types'
import { teamsApi } from '@/api/teams'

export type RegistrationStep = 1 | 2 | 3 | 4

export interface RegistrationResult {
  teamId: string
  login: string
  password: string
  inviteCode: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_DIGITS_MIN = 10

export function useRegistration(eventId: Ref<string>, tracks: Ref<Track[]>) {
  const step         = ref<RegistrationStep>(1)
  const isSubmitting = ref(false)
  const isSendingOtp = ref(false)
  const result       = ref<RegistrationResult | null>(null)
  const error        = ref<string | null>(null)

  const formData = ref<RegistrationFormData>({
    trackId:     '',
    teamName:    '',
    captainName: '',
    email:       '',
    phone:       '',
    inviteCode:  '',
  })

  const emailOtp = ref('')

  const selectedTrack = computed(() =>
    tracks.value.find((t) => t.id === formData.value.trackId) ?? null,
  )

  const canGoNext = computed(() => {
    if (step.value === 1) return !!formData.value.trackId
    if (step.value === 2) {
      const d = formData.value
      const emailOk = EMAIL_RE.test(d.email?.trim() ?? '')
      const phoneDigits = (d.phone ?? '').replace(/\D/g, '')
      const phoneOk = phoneDigits.length >= PHONE_DIGITS_MIN
      return !!(d.teamName?.trim() && d.captainName?.trim() && emailOk && phoneOk)
    }
    if (step.value === 3) return emailOtp.value.trim().length >= 4
    if (step.value === 4) return formData.value.inviteCode.trim().length >= 4
    return false
  })

  const validationHints = computed(() => {
    if (step.value !== 2) return { email: '', phone: '' }
    const d = formData.value
    return {
      email: d.email && !EMAIL_RE.test(d.email.trim()) ? 'Введите корректный email' : '',
      phone: d.phone && d.phone.replace(/\D/g, '').length < PHONE_DIGITS_MIN
        ? 'Телефон должен содержать не менее 10 цифр'
        : '',
    }
  })

  function selectTrack(trackId: string) {
    formData.value.trackId = trackId
  }

  async function goNext() {
    if (!canGoNext.value) return
    if (step.value === 2) {
      // Отправить OTP на email перед переходом к шагу 3
      await sendEmailOtp()
      return
    }
    if (step.value < 4) {
      step.value = (step.value + 1) as RegistrationStep
    }
  }

  function goPrev() {
    if (step.value > 1) {
      step.value = (step.value - 1) as RegistrationStep
      error.value = null
    }
  }

  async function sendEmailOtp() {
    isSendingOtp.value = true
    error.value = null
    try {
      await teamsApi.sendEmailOtp(formData.value.email.trim())
      step.value = 3
    } catch (e: any) {
      error.value = e?.message ?? 'Не удалось отправить код на email'
    } finally {
      isSendingOtp.value = false
    }
  }

  async function verifyEmailOtp(): Promise<boolean> {
    isSubmitting.value = true
    error.value = null
    try {
      await teamsApi.verifyEmailOtp(formData.value.email.trim(), emailOtp.value.trim())
      step.value = 4
      return true
    } catch (e: any) {
      error.value = e?.message ?? 'Неверный или истёкший код'
      return false
    } finally {
      isSubmitting.value = false
    }
  }

  async function submit(): Promise<boolean> {
    if (isSubmitting.value) return false
    isSubmitting.value = true
    error.value = null

    try {
      const res = await teamsApi.register({
        teamName:    formData.value.teamName,
        captainName: formData.value.captainName,
        email:       formData.value.email,
        phone:       formData.value.phone,
        eventId:     eventId.value,
        trackId:     formData.value.trackId,
        inviteCode:  formData.value.inviteCode.trim().toUpperCase(),
      })

      result.value = {
        teamId:     res.id,
        login:      res.login,
        password:   res.password,
        inviteCode: res.inviteCode,
      }
      return true
    } catch (e: any) {
      error.value = e?.message ?? 'Произошла ошибка при регистрации. Попробуйте ещё раз.'
      return false
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    step, formData, emailOtp, selectedTrack,
    canGoNext, validationHints, isSubmitting, isSendingOtp, result, error,
    selectTrack, goNext, goPrev, verifyEmailOtp, submit,
  }
}

// Для существующего капитана — быстрая регистрация на новое мероприятие
export function useQuickJoin(eventId: Ref<string>, tracks: Ref<Track[]>) {
  const step         = ref<1 | 2>(1)
  const trackId      = ref('')
  const inviteCode   = ref('')
  const isSubmitting = ref(false)
  const result       = ref<{ id: string } | null>(null)
  const error        = ref<string | null>(null)

  const selectedTrack = computed(() =>
    tracks.value.find((t) => t.id === trackId.value) ?? null,
  )

  const canGoNext = computed(() => {
    if (step.value === 1) return !!trackId.value
    if (step.value === 2) return inviteCode.value.trim().length >= 4
    return false
  })

  function selectTrack(id: string) {
    trackId.value = id
  }

  function goNext() {
    if (canGoNext.value && step.value < 2) step.value = 2
  }

  function goPrev() {
    if (step.value > 1) {
      step.value = 1
      error.value = null
    }
  }

  async function submit(): Promise<boolean> {
    if (isSubmitting.value) return false
    isSubmitting.value = true
    error.value = null
    try {
      const res = await teamsApi.join({
        eventId:    eventId.value,
        trackId:    trackId.value,
        inviteCode: inviteCode.value.trim().toUpperCase(),
      })
      result.value = res
      return true
    } catch (e: any) {
      error.value = e?.message ?? 'Ошибка при регистрации. Попробуйте ещё раз.'
      return false
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    step, trackId, inviteCode, selectedTrack,
    canGoNext, isSubmitting, result, error,
    selectTrack, goNext, goPrev, submit,
  }
}
