import ToolPage, { toolMetadata } from '../_components/ToolPage'
import Calculator from './Calculator'
import { content } from './content'

export const metadata = toolMetadata(content)

export default function Page() {
  return (
    <ToolPage content={content}>
      <Calculator />
    </ToolPage>
  )
}
