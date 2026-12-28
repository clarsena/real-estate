import React from 'react';

const Header = ({ title, subtitle }: HeaderProps) => {
	return (
		<div className="mb-5">
			<h3 className="text-xl font-semibold">{title}</h3>
			<p className="text-sm text-gray-500 mt-1">{subtitle}</p>
		</div>
	);
};

export default Header;
