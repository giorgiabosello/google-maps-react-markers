import { buttonVariants } from 'fumadocs-ui/components/ui/button'
import { Star } from 'lucide-react'
import { cn } from '@/lib/cn'
import { githubUrl } from '@/lib/shared'

const variants = {
	/** Next to the other landing page buttons. */
	outline:
		'gap-2 rounded-lg border bg-fd-card/70 px-4 py-2.5 text-sm font-semibold backdrop-blur transition-colors hover:border-brand-amber/50 hover:bg-fd-accent',
	/** The call to action that closes the landing page. */
	primary:
		'gap-2 rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-bold text-fd-primary-foreground shadow-lg shadow-brand-amber/20 transition-opacity hover:opacity-90',
	/** Same look as "Edit on GitHub" at the bottom of docs pages. */
	small: cn(buttonVariants({ variant: 'secondary', size: 'sm' }), 'gap-1.5'),
}

/** "Star on GitHub": a link to the repository, where the star button is. */
export const StarOnGitHubButton = ({ variant = 'outline' }: { variant?: keyof typeof variants }) => (
	<a href={githubUrl} className={cn('inline-flex items-center', variants[variant])}>
		<Star
			aria-hidden
			className={cn(
				variant === 'small' ? 'size-3.5' : 'size-4',
				variant === 'primary' ? 'fill-current' : 'fill-brand-amber text-brand-amber',
			)}
		/>
		Star on GitHub
	</a>
)
