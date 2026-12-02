import { describe, expect, it } from 'vitest'
import { loansFor, pembinaanCases, potentialFor, totalAppraisalFor } from '../src/views/pembinaan-gadai/shared/data/prototypeData'
import { isHighExposure } from '../src/views/pembinaan-gadai/survey/highExposureSurvey'

describe('batas varian eksposur pembinaan', () => {
  it('memakai varian tinggi mulai tepat Rp3 miliar', () => {
    expect(isHighExposure(2_999_999_999)).toBe(false)
    expect(isHighExposure(3_000_000_000)).toBe(true)
    expect(isHighExposure(3_000_000_001)).toBe(true)
  })
})

describe('data contoh eksposur', () => {
  it('menyediakan kedua kategori pada setiap outlet', () => {
    for (const outlet of ['pasar-senen', 'atrium']) {
      const exposures = pembinaanCases.filter(row => row.outlet === outlet).map(row => isHighExposure(row.totalExposure))
      expect(exposures).toContain(false)
      expect(exposures).toContain(true)
    }
    expect(pembinaanCases.some(row => row.totalExposure === 3_000_000_000)).toBe(true)
  })

  it('menjaga jumlah dan nominal kredit selaras dengan ringkasan nasabah', () => {
    for (const customer of pembinaanCases) {
      const loans = loansFor(customer)
      expect(loans).toHaveLength(customer.loanCount)
      expect(loans.reduce((sum, loan) => sum + loan.amount, 0)).toBe(customer.totalExposure)
      expect(loans.reduce((sum, loan) => sum + loan.appraisal, 0)).toBe(totalAppraisalFor(customer))
      expect(loans.reduce((sum, loan) => sum + loan.potential, 0)).toBe(potentialFor(customer))
    }
  })
})
