import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'
Object.defineProperty(window, 'matchMedia', {writable:true,value:(query:string)=>({media:query,matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn(),addListener:vi.fn(),removeListener:vi.fn()})})
class TestResizeObserver { observe() {} unobserve() {} disconnect() {} }
vi.stubGlobal('ResizeObserver', TestResizeObserver)
