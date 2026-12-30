/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	RichText,
	store as blockEditorStore,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import { createBlock, type BlockEditProps } from '@wordpress/blocks';
import {
	Button,
	PanelBody,
	__experimentalHStack as HStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import {
	RequiredFieldsBadge,
	RequiredFieldsNotice,
	plainText,
	useRequiredFields,
} from '../shared';

interface InnerBlock {
	clientId: string;
	name: string;
	attributes: Record< string, unknown >;
	innerBlocks: InnerBlock[];
}

const MIN_TABS = 2;
const MAX_TABS = 5;

const TEMPLATE: [ string ][] = [ [ 'measured/tab' ], [ 'measured/tab' ] ];

// WordPress's "plus" icon, inline: the dashicons font isn't loaded in the
// editor canvas.
const PlusIcon = (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 24 24"
		width="24"
		height="24"
		aria-hidden="true"
		focusable="false"
	>
		<path
			fill="currentColor"
			d="M11 12.5V17.5H12.5V12.5H17.5V11H12.5V6H11V11H6V12.5H11Z"
		/>
	</svg>
);

/**
 * Whether a tab has content: any block other than an empty paragraph.
 *
 * @param blocks The tab's inner blocks.
 */
const hasContent = ( blocks: InnerBlock[] ): boolean =>
	blocks.some(
		( block ) =>
			block.name !== 'core/paragraph' ||
			plainText( block.attributes.content ) !== ''
	);

export default function Edit( {
	clientId,
}: BlockEditProps< Record< string, unknown > > ) {
	const [ active, setActive ] = useState( 0 );

	const { tabs, selectedTab } = useSelect(
		( select ) => {
			const store = select( blockEditorStore );
			const children = store.getBlocks( clientId ) as InnerBlock[];
			const selected = store.getSelectedBlockClientId() as string | null;
			const path = selected
				? [ selected, ...store.getBlockParents( selected ) ]
				: [];

			return {
				tabs: children,
				selectedTab: children.findIndex( ( tab ) =>
					path.includes( tab.clientId )
				),
			};
		},
		[ clientId ]
	);

	const { updateBlockAttributes, insertBlock, removeBlock } =
		useDispatch( blockEditorStore );

	// Show the tab that holds the selected block.
	useEffect( () => {
		if ( selectedTab >= 0 ) {
			setActive( selectedTab );
		}
	}, [ selectedTab ] );

	const current = Math.min( active, Math.max( 0, tabs.length - 1 ) );

	const missing: string[] = [];
	if ( tabs.length < MIN_TABS ) {
		missing.push( __( 'At least two tabs', 'measured-events' ) );
	}
	if ( tabs.length > MAX_TABS ) {
		missing.push(
			sprintf(
				/* translators: %d: number of tabs to remove. */
				__( 'No more than five tabs (remove %d)', 'measured-events' ),
				tabs.length - MAX_TABS
			)
		);
	}
	tabs.forEach( ( tab, index ) => {
		if ( plainText( tab.attributes.label ) === '' ) {
			missing.push(
				/* translators: %d: tab number. */
				sprintf( __( 'Tab %d label', 'measured-events' ), index + 1 )
			);
		}
		if ( ! hasContent( tab.innerBlocks ) ) {
			missing.push(
				/* translators: %d: tab number. */
				sprintf( __( 'Tab %d content', 'measured-events' ), index + 1 )
			);
		}
	} );
	useRequiredFields( clientId, missing );

	const blockProps = useBlockProps( {
		className: [ 'measured-tabs', missing.length ? 'is-incomplete' : '' ]
			.filter( Boolean )
			.join( ' ' ),
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'measured-tabs__panels' },
		{
			// At five tabs nothing more can be inserted (this also removes
			// the toolbar's own "Add tab" button).
			allowedBlocks: tabs.length >= MAX_TABS ? [] : [ 'measured/tab' ],
			template: TEMPLATE,
			renderAppender: false,
		}
	);

	const addTab = () => {
		// Keep the Tabs block selected, so its sidebar stays open.
		insertBlock(
			createBlock( 'measured/tab' ),
			tabs.length,
			clientId,
			false
		);
		setActive( tabs.length );
	};

	const tabLabel = ( index: number ) =>
		plainText( tabs[ index ]?.attributes.label ) ||
		sprintf(
			/* translators: %d: tab number. */
			__( 'Tab %d', 'measured-events' ),
			index + 1
		);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Tabs', 'measured-events' ) }>
					<VStack spacing={ 4 }>
						<RequiredFieldsNotice missing={ missing } />
						{ tabs.map( ( tab, index ) => (
							<HStack key={ tab.clientId }>
								<Button
									variant="link"
									onClick={ () => setActive( index ) }
								>
									{ tabLabel( index ) }
								</Button>
								<Button
									size="small"
									icon="no-alt"
									isDestructive
									label={ sprintf(
										/* translators: %s: tab label. */
										__( 'Remove %s', 'measured-events' ),
										tabLabel( index )
									) }
									disabled={ tabs.length <= MIN_TABS }
									onClick={ () => {
										removeBlock( tab.clientId, false );
										setActive( Math.max( 0, index - 1 ) );
									} }
								/>
							</HStack>
						) ) }
						<Button
							__next40pxDefaultSize
							variant="secondary"
							disabled={ tabs.length >= MAX_TABS }
							onClick={ addTab }
						>
							{ __( 'Add tab', 'measured-events' ) }
						</Button>
						<p className="measured-tabs-help">
							{ __(
								'Between 2 and 5 tabs. Each needs a label and some content.',
								'measured-events'
							) }
						</p>
					</VStack>
				</PanelBody>
			</InspectorControls>

			<section { ...blockProps }>
				<RequiredFieldsBadge missing={ missing } />
				{ /* Only the open tab's panel shows. */ }
				<style>
					{ `#block-${ clientId } .measured-tabs__panels > .measured-tabs__panel:not(:nth-child(${
						current + 1
					})) { display: none; }` }
				</style>
				<div className="measured-tabs__inner">
					<div className="measured-tabs__list">
						{ tabs.map( ( tab, index ) => (
							<div
								key={ tab.clientId }
								className={ `measured-tabs__tab${
									index === current ? ' is-active' : ''
								}` }
								onClick={ () => setActive( index ) }
								onFocus={ () => setActive( index ) }
								role="presentation"
							>
								<RichText
									tagName="span"
									value={
										( tab.attributes.label as string ) ?? ''
									}
									allowedFormats={ [] }
									withoutInteractiveFormatting
									placeholder={ __(
										'Tab label',
										'measured-events'
									) }
									aria-label={ sprintf(
										/* translators: %d: tab number. */
										__( 'Tab %d label', 'measured-events' ),
										index + 1
									) }
									onChange={ ( value: string ) =>
										updateBlockAttributes( tab.clientId, {
											label: value,
										} )
									}
								/>
							</div>
						) ) }
						{ tabs.length < MAX_TABS && (
							<Button
								className="measured-tabs__add"
								icon={ PlusIcon }
								label={ __( 'Add tab', 'measured-events' ) }
								onClick={ addTab }
							/>
						) }
					</div>
					<div { ...innerBlocksProps } />
				</div>
			</section>
		</>
	);
}
