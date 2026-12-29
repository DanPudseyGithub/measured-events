interface Props {
	title: string;
	details?: string[];
}

/**
 * Editor preview matching the placeholder markup in each block's render.php.
 * Remove once the block is designed.
 *
 * @param props         Component props.
 * @param props.title   Block title.
 * @param props.details Lines of detail (variant, spacing…).
 */
export function BlockPlaceholder( { title, details = [] }: Props ) {
	return (
		<div className="measured-placeholder">
			<p className="measured-placeholder__label">{ title }</p>
			{ details.map( ( detail ) => (
				<p key={ detail } className="measured-placeholder__meta">
					{ detail }
				</p>
			) ) }
		</div>
	);
}
