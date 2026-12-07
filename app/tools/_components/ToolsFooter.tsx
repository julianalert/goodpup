import SiteFooter from '@/app/_components/SiteFooter'

// The tools share the site footer; only the legal line is theirs.
export default function ToolsFooter() {
  return (
    <SiteFooter disclaimer="These tools give general guidance only and do not replace a veterinary examination. If you are worried about your dog, call your vet." />
  )
}
