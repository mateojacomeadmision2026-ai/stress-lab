import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within, fireEvent } from '@testing-library/react'
import Neuro from './index'
import { regions, organs, targets, phaseNames } from './data'

afterEach(cleanup)

describe('atlas cerebral en dispositivos sin WebGL',()=>{
  it('permite explorar y aislar regiones en 2D mediante botones nativos',()=>{
    render(<Neuro page="cerebro"/>)
    expect(screen.getByRole('button',{name:'2D'})).toHaveAttribute('aria-pressed','true')
    for(const region of regions){
      fireEvent.click(screen.getByRole('button',{name:region.name}))
      expect(within(screen.getByRole('article')).getByRole('heading',{name:region.name})).toBeInTheDocument()
      expect(screen.getByText(region.connection)).toBeInTheDocument()
    }
    fireEvent.click(screen.getByRole('button',{name:'Aislar'}))
    expect(screen.getByRole('button',{name:'Ver conjunto'})).toHaveAttribute('aria-pressed','true')
    const figure = screen.getByRole('img')
    expect(figure.querySelectorAll('.neuro-hotspot')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button',{name:'Ver conjunto'}))
    expect(figure.querySelectorAll('.neuro-hotspot')).toHaveLength(regions.length)
  })
  it('acota y restablece la ampliación y conserva el visor cuando falla WebGL',()=>{
    render(<Neuro page="cerebro"/>)
    const zoom = screen.getByRole('button',{name:'Acercar'})
    for(let i=0;i<6;i++) fireEvent.click(zoom)
    expect(zoom).toBeDisabled()
    fireEvent.click(screen.getByRole('button',{name:'Restablecer vista'}))
    expect(zoom).toBeEnabled()
    fireEvent.click(screen.getByRole('button',{name:'3D'}))
    expect(screen.getByRole('status')).toHaveTextContent('vista 2D')
    expect(screen.getByRole('img')).toBeInTheDocument()
  })
})

describe('atlas corporal y regulación autónoma',()=>{
  it('explica el mecanismo y alcance de la evidencia en cada órgano',()=>{
    render(<Neuro page="cuerpo"/>)
    for(const organ of organs) {
      fireEvent.click(screen.getByRole('button',{name:organ.name}))
      expect(screen.getByText(organ.evidence)).toBeInTheDocument()
    }
  })
  it('ofrece una descripción específica para cada órgano y fase',()=>{
    render(<Neuro page="autonomo"/>)
    for(const target of targets) {
      fireEvent.click(screen.getByRole('button',{name:target.name}))
      for(const phase of Object.keys(phaseNames) as (keyof typeof phaseNames)[]){
        fireEvent.click(screen.getByRole('button',{name:phaseNames[phase]}))
        expect(screen.getByText(target.states[phase])).toBeInTheDocument()
      }
    }
  })
})
