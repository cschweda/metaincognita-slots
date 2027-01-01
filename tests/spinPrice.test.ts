import { expect, it } from 'vitest'
import { FLOOR } from '../app/machines'
import { spinPrice } from '../app/utils/spinPrice'

it('says what a spin really costs, never just what a credit does', () => {
  const said = Object.fromEntries(FLOOR.map(d => [d.id, spinPrice(d)]))
  expect(said).toMatchObject({
    'thunderhoof': '40¢ a spin',
    'thunder-vault': '25¢ a spin',
    'canal-royale': '1¢ to 25¢ a spin',
    'diamond-doubler': '$1 to $3 a spin',
    'big-lulu': '$10 a spin',
    'stock-rush': '75¢ a spin',
    'temple-of-gold': 'Free'
  })
})
