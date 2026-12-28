// 이 레포 안의 발췌를 원본 파일과 비교하려고 이 테스트에서만 Node 타입을 쓴다
/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { projectCode, projects } from '.'

const repoRoot = new URL('../../../', import.meta.url)

// 항목 문장을 고쳤는데 projectCode.json의 키를 안 고치면 코드 버튼이 조용히 사라진다. 그런 경우 실패한다
describe('projectCode', () => {
  for (const [slug, codes] of Object.entries(projectCode)) {
    const project = projects.find((p) => p.slug === slug)

    it(`${slug}: 있는 프로젝트다`, () => {
      expect(project).toBeDefined()
    })

    for (const [item, sample] of Object.entries(codes)) {
      it(`${slug}: "${item.slice(0, 20)}…"는 내 담당 항목과 문장이 같다`, () => {
        expect(project?.mine).toContain(item)
        expect(sample.code.trim()).not.toBe('')
      })

      if (sample.url) {
        // 다른 저장소의 코드는 커밋에 고정된 GitHub 주소로 연결한다
        it(`${slug}: "${item.slice(0, 20)}…"는 커밋에 고정된 GitHub 주소다`, () => {
          expect(sample.url).toMatch(/^https:\/\/github\.com\/Oh-giseok\/[^/]+\/blob\/[0-9a-f]{40}\/.+#L\d+-L\d+$/)
        })
      } else {
        // 주소가 없으면 이 레포의 파일이다. 원본을 고쳤는데 발췌를 안 고치면 실패한다
        it(`${slug}: "${item.slice(0, 20)}…"는 ${sample.file}의 내용과 같다`, () => {
          const source = readFileSync(new URL(sample.file, repoRoot), 'utf-8').replace(/\r\n/g, '\n')
          expect(source).toContain(sample.code)
        })
      }
    }
  }
})
