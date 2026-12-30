/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import {
	PanelBody,
	SelectControl,
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { GRAPHICS, type GraphicName } from '../../graphics';
import { ReactComponent as ChatIcon } from '../../icons/chat-alt-fill.svg';
import {
	RequiredFieldsBadge,
	RequiredFieldsNotice,
	plainText,
	useRequiredFields,
	type Option,
} from '../shared';

interface Testimonial {
	quote: string;
	name: string;
	company: string;
}

type Graphic = GraphicName | 'none';

interface Attributes extends Record< string, unknown > {
	graphic: Graphic;
	testimonials: Testimonial[];
}

const MIN = 1;
const MAX = 2;
const EMPTY: Testimonial = { quote: '', name: '', company: '' };

const COUNT_OPTIONS = [
	{ label: __( 'One testimonial', 'measured-events' ), value: '1' },
	{ label: __( 'Two testimonials', 'measured-events' ), value: '2' },
];

// Same choices as the Hero graphic.
const GRAPHIC_OPTIONS: Option< Graphic >[] = [
	{ label: __( 'None', 'measured-events' ), value: 'none' },
	...( Object.keys( GRAPHICS ) as GraphicName[] ).map( ( value ) => ( {
		label: GRAPHICS[ value ].label,
		value,
	} ) ),
];

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
}: BlockEditProps< Attributes > ) {
	const testimonials = (
		attributes.testimonials.length ? attributes.testimonials : [ EMPTY ]
	)
		.slice( 0, MAX )
		.map( ( item ) => ( { ...EMPTY, ...item } ) );

	const { graphic } = attributes;
	const GraphicComponent =
		graphic !== 'none' ? GRAPHICS[ graphic ]?.Component : undefined;

	const missing: string[] = [];
	testimonials.forEach( ( item, index ) => {
		const n = index + 1;
		if ( plainText( item.quote ) === '' ) {
			missing.push(
				/* translators: %d: testimonial number. */
				sprintf( __( 'Testimonial %d quote', 'measured-events' ), n )
			);
		}
		if ( plainText( item.name ) === '' ) {
			missing.push(
				/* translators: %d: testimonial number. */
				sprintf( __( 'Testimonial %d name', 'measured-events' ), n )
			);
		}
	} );
	useRequiredFields( clientId, missing );

	const setItem = ( index: number, patch: Partial< Testimonial > ) =>
		setAttributes( {
			testimonials: testimonials.map( ( item, i ) =>
				i === index ? { ...item, ...patch } : item
			),
		} );

	const setCount = ( count: number ) => {
		const next = Math.min( MAX, Math.max( MIN, count ) );
		setAttributes( {
			testimonials: Array.from(
				{ length: next },
				( _, index ) =>
					testimonials[ index ] ??
					attributes.testimonials[ index ] ??
					EMPTY
			),
		} );
	};

	const blockProps = useBlockProps( {
		className: [
			'measured-previous-work-testimonials',
			missing.length ? 'is-incomplete' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'measured-events' ) }>
					<VStack spacing={ 4 }>
						<RequiredFieldsNotice missing={ missing } />
						<SelectControl
							__next40pxDefaultSize
							label={ __( 'Testimonials', 'measured-events' ) }
							help={ __(
								'The second one sits on the right. Quote marks are added for you.',
								'measured-events'
							) }
							value={ String( testimonials.length ) }
							options={ COUNT_OPTIONS }
							onChange={ ( value: string ) =>
								setCount( Number( value ) )
							}
						/>
						<SelectControl
							__next40pxDefaultSize
							label={ __(
								'Testimonial graphic',
								'measured-events'
							) }
							help={ __(
								'Sits behind the first testimonial.',
								'measured-events'
							) }
							value={ graphic }
							options={ GRAPHIC_OPTIONS }
							onChange={ ( value: string ) =>
								setAttributes( { graphic: value as Graphic } )
							}
						/>
					</VStack>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<RequiredFieldsBadge missing={ missing } />
				{ testimonials.map( ( item, index ) => (
					<figure
						key={ index }
						className={ `measured-previous-work-testimonials__card measured-previous-work-testimonials__card--${
							index === 0 ? 'start' : 'end'
						}` }
					>
						{ index === 0 && GraphicComponent && (
							<span
								className="measured-previous-work-testimonials__graphic"
								aria-hidden="true"
							>
								<GraphicComponent />
							</span>
						) }
						<blockquote className="measured-previous-work-testimonials__quote">
							<RichText
								tagName="p"
								value={ item.quote }
								allowedFormats={ [
									'core/bold',
									'core/italic',
								] }
								placeholder={ __(
									'Quote (no quote marks needed)',
									'measured-events'
								) }
								onChange={ ( value: string ) =>
									setItem( index, { quote: value } )
								}
							/>
						</blockquote>
						<figcaption className="measured-previous-work-testimonials__author">
							<ChatIcon
								className="measured-previous-work-testimonials__icon"
								aria-hidden="true"
							/>
							<span className="measured-previous-work-testimonials__attribution">
								<RichText
									tagName="span"
									className="measured-previous-work-testimonials__name"
									value={ item.name }
									allowedFormats={ [] }
									placeholder={ __(
										'Name',
										'measured-events'
									) }
									onChange={ ( value: string ) =>
										setItem( index, { name: value } )
									}
								/>
								<RichText
									tagName="span"
									className="measured-previous-work-testimonials__company"
									value={ item.company }
									allowedFormats={ [] }
									placeholder={ __(
										'Company (optional)',
										'measured-events'
									) }
									onChange={ ( value: string ) =>
										setItem( index, { company: value } )
									}
								/>
							</span>
						</figcaption>
					</figure>
				) ) }
			</div>
		</>
	);
}
