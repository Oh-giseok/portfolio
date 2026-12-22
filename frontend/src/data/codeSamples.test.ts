// 원본 파일을 읽으려고 이 테스트에서만 Node 타입을 쓴다
/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { codeSamples } from '.'

// 모달의 코드 발췌가 원본 파일과 어긋나면(원본을 고쳤는데 발췌를 안 고친 경우) 실패한다
const repoRoot = new URL('../../../', import.meta.url)

describe('codeSamples', () => {
  // 팀 프로젝트 발췌(url)는 커밋에 고정된 permalink, 과정 실습 발췌(local)는 레포 밖 파일, 재현 예시(example)는 원본이 없어 읽지 않는다
  for (const [skill, sample] of Object.entries(codeSamples).filter(([, s]) => !s.url && !s.local && !s.example)) {
    it(`${skill}: ${sample.file}의 내용과 같다`, () => {
      const source = readFileSync(new URL(sample.file, repoRoot), 'utf-8').replace(/\r\n/g, '\n')
      expect(source).toContain(sample.code)
    })
  }
})
