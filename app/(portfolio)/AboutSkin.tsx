import { SkinPart } from '@/components/SkinPart';
import s from './about-skin.module.css';

export function AboutSkin() {
	return (
		<div className={s.portrait} data-portrait="" aria-hidden="true">
			<div className={s.model}>
				<SkinPart
					className={s.head}
					origin={[0, 0]}
					outer={[32, 0]}
					width={8}
					height={8}
					depth={8}
				/>
				<SkinPart
					className={s.body}
					origin={[16, 16]}
					outer={[16, 32]}
					width={8}
					height={12}
					depth={4}
				/>
				<SkinPart
					className={s.rightArm}
					origin={[40, 16]}
					outer={[40, 32]}
					width={4}
					height={12}
					depth={4}
				/>
				<SkinPart
					className={s.leftArm}
					origin={[32, 48]}
					outer={[48, 48]}
					width={4}
					height={12}
					depth={4}
				/>
				<SkinPart
					className={s.rightLeg}
					origin={[0, 16]}
					outer={[0, 32]}
					width={4}
					height={12}
					depth={4}
				/>
				<SkinPart
					className={s.leftLeg}
					origin={[16, 48]}
					outer={[0, 48]}
					width={4}
					height={12}
					depth={4}
				/>
			</div>
		</div>
	);
}
