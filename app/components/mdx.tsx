import { MDXContent } from '@content-collections/mdx/react';
import Accordion from 'app/thoughts/accordion';
import EnergyChart from 'app/thoughts/energy-chart';
import TooltipDemo from 'app/thoughts/tooltip-demo';
import Link from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';

type HeadingProps = ComponentPropsWithoutRef<'h1'>;
type ParagraphProps = ComponentPropsWithoutRef<'p'>;
type ListProps = ComponentPropsWithoutRef<'ol'>;
type AnchorProps = ComponentPropsWithoutRef<'a'>;
type BlockquoteProps = ComponentPropsWithoutRef<'blockquote'>;

const h2ClassName = 'mt-16 font-medium first:mt-0 scroll-mt-20';

export const components = {
	Accordion,
	EnergyChart,
	TooltipDemo,
	// The page title is the only h1, so a `#` heading in a post renders as h2
	h1: ({ children, ...props }: HeadingProps) => (
		<h2 className={h2ClassName} {...props}>
			{children}
		</h2>
	),
	h2: ({ children, ...props }: HeadingProps) => (
		<h2 className={h2ClassName} {...props}>
			{children}
		</h2>
	),
	h3: ({ children, ...props }: HeadingProps) => (
		<h3 className='mt-10 font-medium first:mt-0 scroll-mt-20' {...props}>
			{children}
		</h3>
	),
	h4: ({ children, ...props }: HeadingProps) => (
		<h4 className='mt-8 text-soft first:mt-0 scroll-mt-20' {...props}>
			{children}
		</h4>
	),
	ol: (props: ListProps) => (
		<ol
			className='mt-5 list-decimal space-y-2 pl-5 marker:text-soft in-[li]:mt-2'
			{...props}
		/>
	),
	ul: (props: ListProps) => (
		<ul
			className='mt-5 list-disc space-y-2 pl-5 marker:text-soft in-[li]:mt-2'
			{...props}
		/>
	),
	strong: (props: ComponentPropsWithoutRef<'strong'>) => (
		<strong className='font-medium' {...props} />
	),
	p: ({ children, ...props }: ParagraphProps) => (
		<p className='mt-5 text-pretty first:mt-0 [&_img]:rounded-lg' {...props}>
			{children}
		</p>
	),
	a: ({ href, children, ...props }: AnchorProps) => {
		const className = 'link';

		if (href?.startsWith('/')) {
			return (
				<Link href={href} className={className} {...props}>
					{children}
				</Link>
			);
		}
		if (href?.startsWith('#')) {
			return (
				<a href={href} className={className} {...props}>
					{children}
				</a>
			);
		}
		return (
			<a
				href={href}
				target='_blank'
				rel='noopener noreferrer'
				className={className}
				{...props}
			>
				{children}
			</a>
		);
	},
	code: (
		props: ComponentPropsWithoutRef<'code'> & { 'data-language'?: string },
	) => {
		// Fenced blocks are colored by rehype-pretty-code; only style inline code
		if (props['data-language']) {
			return <code {...props} />;
		}
		return (
			<code className='rounded-sm bg-tint px-1.5 py-0.5 text-sm' {...props} />
		);
	},
	pre: (props: ComponentPropsWithoutRef<'pre'>) => (
		<pre className='overflow-x-auto p-4 text-sm leading-6 sm:p-5' {...props} />
	),
	table: (props: ComponentPropsWithoutRef<'table'>) => (
		<div className='mt-5 overflow-x-auto'>
			<table
				className='w-full text-left tabular-nums max-sm:text-xs'
				{...props}
			/>
		</div>
	),
	th: (props: ComponentPropsWithoutRef<'th'>) => (
		<th
			className='border-line border-b py-2 pr-4 align-bottom font-medium last:pr-0'
			{...props}
		/>
	),
	td: (props: ComponentPropsWithoutRef<'td'>) => (
		<td
			className='border-line border-b py-2 pr-4 align-top first:text-soft last:pr-0'
			{...props}
		/>
	),
	blockquote: (props: BlockquoteProps) => (
		<blockquote
			className='mt-5 border-line border-l pl-5 text-soft'
			{...props}
		/>
	),
};

export function MDX({ code }: { code: string }) {
	return <MDXContent code={code} components={components} />;
}
