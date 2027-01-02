/**
 * Test pages with every theme block and variant, filled in the way an
 * editor would, for the accessibility scan (a fresh wp-env site has none
 * of the real pages).
 *
 * Keep this in step with the blocks: a new block or variant belongs here.
 */

type Attributes = Record< string, unknown >;

const block = ( name: string, attributes: Attributes = {}, inner = '' ) =>
	inner
		? `<!-- wp:${ name } ${ JSON.stringify(
				attributes
			) } -->${ inner }<!-- /wp:${ name } -->`
		: `<!-- wp:${ name } ${ JSON.stringify( attributes ) } /-->`;

const paragraph = ( text: string ) =>
	`<!-- wp:paragraph --><p>${ text }</p><!-- /wp:paragraph -->`;

const LOREM =
	'We run bars at festivals, stadiums and weddings, with the people, kit and stock to match.';

/**
 * The pages: title and block markup.
 *
 * @param image Id of an uploaded image (with alt text).
 * @param video Id of an uploaded video.
 */
export function allBlocksPages(
	image: number,
	video: number
): Array< {
	title: string;
	content: string;
	meta?: Record< string, string >;
} > {
	const panelColumn = ( heading: string ) =>
		block( 'measured/panel-column', { heading }, paragraph( LOREM ) );
	const caseStudyColumn = ( heading: string ) =>
		block(
			'measured/case-study-column',
			{ eyebrow: 'The brief', heading },
			paragraph( LOREM )
		);
	const caseStudy = ( variant: string ) =>
		block(
			'measured/case-study',
			{
				variant,
				label: 'Case study',
				meta: 'Festival, 2026',
				stats: [
					{
						value: '40k',
						label: 'Guests',
						detail: 'Over three days',
					},
					{ value: '12', label: 'Bars', detail: 'Across the site' },
					{ value: '98%', label: 'Uptime', detail: 'Card payments' },
				],
				images: [
					{ id: image },
					{ id: image },
					{ id: image },
					{ id: image },
				],
				quote: 'They made the busiest weekend of the year feel easy.',
				citation: 'Festival director',
			},
			caseStudyColumn( 'A new bar layout' ) +
				caseStudyColumn( 'Faster service' )
		);

	return [
		{
			title: 'E2E all blocks',
			content: [
				block( 'measured/hero', {
					title: 'Every block',
					intro: LOREM,
					graphic: 'festivals',
					mediaId: image,
					pillars: [
						{ label: 'Bars', text: 'Designed and built for you' },
						{ label: 'People', text: 'Trained, friendly staff' },
						{ label: 'Stock', text: 'Sourced and managed' },
					],
				} ),
				// No heading, straight after the hero's h1 (as on Festivals): the
				// tile titles must be h2, not skip a level.
				block( 'measured/panel', {
					variant: 'four-tiles',
					imageTiles: [ 1, 2, 3, 4 ].map( ( n ) => ( {
						eyebrow: `Step ${ n }`,
						title: `Tile ${ n }`,
						text: LOREM,
						mediaId: image,
					} ) ),
				} ),
				block(
					'measured/panel',
					{ variant: 'three-column', heading: 'Three columns' },
					panelColumn( 'Plan' ) +
						panelColumn( 'Build' ) +
						panelColumn( 'Serve' )
				),
				block( 'measured/panel', {
					variant: 'two-column',
					heading: 'Two columns',
					mediaId: image,
					quote: 'A quote from a happy client.',
					citation: 'Client name',
					citationDetail: 'Event manager',
				} ),
				block( 'measured/panel', {
					variant: 'one-column',
					heading: 'One column',
					mediaId: image,
					secondaryMediaId: image,
					showList: true,
					listHeading: 'What we bring',
					listItems: [ 'Bars', 'Staff', 'Stock' ],
					showStatement: true,
					statement: 'Everything, handled.',
				} ),
				block( 'measured/panel', {
					variant: 'blocks',
					heading: 'Blocks',
					introHeading: 'How it works',
					introText: LOREM,
					tiles: [
						{ label: 'Plan', icon: 'check', color: 'plum' },
						{ label: 'Build', icon: 'check', color: 'plum' },
						{ label: 'Serve', icon: 'check', color: 'plum' },
					],
					closingText: LOREM,
				} ),
				block( 'measured/heading-reveal', {
					theme: 'default',
					heading: 'Heading reveal',
					mediaId: image,
				} ),
				caseStudy( 'default' ),
				block(
					'measured/previous-work',
					{ heading: 'Previous work' },
					block( 'measured/previous-work-item', {
						layout: 'text-left',
						heading: 'A festival',
						tagline: 'Three days, twelve bars',
						copy: LOREM,
						tags: [ 'Festivals', 'Bars' ],
						mediaId: image,
					} ) +
						block( 'measured/previous-work-testimonials', {
							graphic: 'festivals',
							testimonials: [
								{
									quote: 'Brilliant.',
									name: 'A client',
									company: 'A company',
								},
								{
									quote: 'Faultless.',
									name: 'Another client',
									company: 'Another company',
								},
							],
						} )
				),
				block( 'measured/logo-grid', {
					label: 'Partners',
					logos: [ 1, 2, 3, 4, 5, 6 ].map( () => ( { id: image } ) ),
				} ),
				block(
					'measured/rich-text',
					{},
					'<!-- wp:heading --><h2 class="wp-block-heading">Rich text</h2><!-- /wp:heading -->' +
						paragraph( `${ LOREM } <a href="#">A link</a>.` ) +
						'<!-- wp:list --><ul class="wp-block-list"><!-- wp:list-item --><li>One</li><!-- /wp:list-item --><!-- wp:list-item --><li>Two</li><!-- /wp:list-item --></ul><!-- /wp:list -->'
				),
				block(
					'measured/tabs',
					{},
					block(
						'measured/tab',
						{ label: 'First' },
						paragraph( LOREM )
					) +
						block(
							'measured/tab',
							{ label: 'Second' },
							paragraph( LOREM )
						)
				),
				block( 'measured/video', {
					variant: 'simple',
					videoId: video,
					posterId: image,
				} ),
				block( 'measured/video', {
					variant: 'showreel',
					videoId: video,
					posterId: image,
				} ),
				block( 'measured/blockquote', { variant: 'default' } ),
				block( 'measured/divider', { variant: 'default' } ),
				block( 'measured/divider', { variant: 'simple' } ),
			].join( '' ),
		},
		{
			title: 'E2E all blocks weddings',
			// The Weddings site theme, as the Weddings & parties page uses.
			meta: { measured_site_theme: 'custom' },
			content: [
				block( 'measured/hero', {
					variant: 'weddings',
					title: 'Weddings',
					intro: LOREM,
					graphic: 'weddings',
					mediaId: image,
					ribbonWords: [ 'Weddings', 'Parties', 'Celebrations' ],
				} ),
				block( 'measured/heading-reveal', {
					theme: 'weddings',
					heading: 'Heading reveal',
					mediaId: image,
				} ),
				caseStudy( 'weddings' ),
				block( 'measured/blockquote', { variant: 'weddings' } ),
				block( 'measured/divider', { variant: 'weddings' } ),
				block( 'measured/video', {
					variant: 'mask-reveal',
					videoId: video,
					heading: 'Mask reveal',
					text: LOREM,
				} ),
			].join( '' ),
		},
		{
			title: 'E2E all blocks home',
			content: block( 'measured/home-hero', {
				eyebrow: 'Measured',
				heading: 'Bars for events',
				intro: LOREM,
				mediaId: image,
				tiles: [
					{ title: 'Festivals', text: LOREM },
					{ title: 'Weddings', text: LOREM },
					{ title: 'Stadiums', text: LOREM },
					{ title: 'Brands', text: LOREM },
				],
			} ),
		},
	];
}
