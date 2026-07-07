338 MATHEMATICS 



## **Chapter 10** 

# **VECTOR ALGEBRA** 

- **_In most sciences one generation tears down what another has built and what_** 

- **_one has established another undoes. In Mathematics alone each generation builds a new story to the old structure. – HERMAN HANKEL_** � 

### **10.1  Introduction** 

In our day to day life, we come across many queries such as – What is your height? How should a football player hit the ball to give a pass to another player of his team? Observe that a possible answer to the first query may be 1.6 meters, a quantity that involves only one value (magnitude) which is a real number. Such quantities are called _scalars_ . However, an answer to the second query is a quantity (called force) which involves muscular strength (magnitude) and direction (in which another player is positioned). Such quantities are called _vectors._ In mathematics, physics and engineering, we frequently come across with both types of quantities, namely, scalar quantities such as length, mass, time, distance, speed, area, volume, temperature, work, 



**W.R. Hamilton (1805-1865)** 

money, voltage, density, resistance etc. and vector quantities like displacement, velocity, acceleration,  force, weight, momentum, electric field intensity etc. 

In this chapter, we will study some of the basic concepts about vectors, various operations on vectors, and their algebraic and geometric properties. These two type of properties, when considered together give a full realisation to the concept of vectors, and lead to their vital applicability in various areas as mentioned above. 

### **10.2  Some Basic Concepts** 

Let ‘ _l_ ’ be any straight line in plane or three dimensional space. This line can be given two directions by means of arrowheads. A line with one of these directions prescribed is called a _directed line_ (Fig 10.1 (i), (ii)). 

Reprint 2026-27 

VECTOR ALGEBRA 339 

**Fig 10.1** 

Now observe that if we restrict the line _l_ to the line segment AB, then a magnitude is prescribed on the line _l_ with one of the two directions, so that we obtain a _directed line segment_ (Fig 10.1(iii)). Thus, a directed line segment has magnitude as well as direction. 

**Definition 1** A quantity that has magnitude as well as direction is called a vector. 

Notice that a directed line segment is a vector (Fig 10.1(iii)), denoted as or simply as , and read as ‘vector ’ or ‘vector ’. 

The point A from where the vector starts is called its _initial point_ , and the point B where it ends is called its _terminal point_ . The distance between initial and terminal points of a vector is called the _magnitude_ (or length) of the vector, denoted as | |, or | |, or _a_ . The arrow indicates the direction of the vector. 

<mark>�</mark><sup>**<mark>Note</mark>**Since the length is never negative, the notation |</sup> | < 0 has no meaning. 

#### **Position Vector** 

From Class XI, recall the three dimensional right handed rectangular coordinate system (Fig 10.2(i)). Consider a point P in space, having coordinates ( _x_ , _y_ , _z_ ) with respect to the origin O(0, 0, 0). Then, the vector having O and P as its initial and terminal points, respectively, is called the _position vector_ of the point P with respect to O. Using distance formula (from Class XI), the magnitude of (or ) is given by 



In practice, the position vectors of points A, B, C, etc., with respect to the origin O are denoted by , , , etc., respectively (Fig 10.2 (ii)). 

Reprint 2026-27 

340 MATHEMATICS 







<!-- Start of picture text -->
Fig 10.2<br><!-- End of picture text -->

#### **Direction Cosines** 

Consider the position vector of a point P( _x_ , _y_ , _z_ ) as in Fig 10.3. The angles α, β, γ made by the vector  with the positive directions of _x_ , _y_ and _z_ -axes respectively, are called its _direction angles_ . The cosine values of these angles, i.e., cos α, cos β and cos γ are called _direction cosines_ of the vector , and usually denoted by _l_ , _m_ and _n_ , respectively. **Z** 



<!-- Start of picture text -->
Z<br>C<br>z P( x,y,z )<br>r<br>O y Y<br>B<br>P<br>x<br>A<br>O<br>90°<br>X<br>A<br>Fig 10.3 X<br><!-- End of picture text -->

From  Fig 10.3, one may note that the triangle OAP is right angled, and in it, we have . Similarly, from the right angled triangles OBP and 

_<u>y</u> z_ OCP, we may write cos β = and cos γ = . Thus, the coordinates of the point P may _r r_ also be expressed as ( _lr_ , _mr_ , _nr_ ).  The numbers _lr_ , _mr_ and _nr_ , proportional to the direction cosines are called as _direction ratios_ of vector , and denoted as _a_ , _b_ and _c_ , respectively. 

Reprint 2026-27 

VECTOR ALGEBRA 

341 

<mark>�</mark><sup>**<mark>Note</mark>**One may note that</sup><sup>_l_2 +</sup><sup>_m_2 +</sup><sup>_n_2 = 1 but</sup><sup>_a_2 +</sup><sup>_b_2 +</sup><sup>_c_2≠ 1, in general.</sup> 

### **10.3  Types of Vectors** 

**Zero Vector** A vector whose initial and terminal points coincide, is called a zero vector (or null vector), and denoted as . Zero vector can not be assigned a definite direction as it has zero magnitude. Or, alternatively otherwise, it may be regarded as having any direction. The vectors represent the zero vector, 

**Unit Vector** A vector whose magnitude is unity (i.e., 1 unit) is called a unit vector. The ˆ unit vector in the direction of a given vector is denoted by _a_ . 

**Coinitial Vectors** Two or more vectors having the same initial point are called coinitial vectors. 

**Collinear Vectors** Two or more vectors are said to be collinear if they are parallel to the same line, irrespective of their magnitudes and directions. 

**Equal Vectors** Two vectors are said to be equal, if they have the same magnitude and direction regardless of the positions of their initial points, and written as . 

**Negative of a Vector** A vector whose magnitude is the same as that of a given vector (say, ), but direction is opposite to that of it, is called _negative_ of the given vector. For example, vector is negative of the vector , and written as = – . **_Remark_** The vectors defined above are such that any of them may be subject to its parallel displacement without changing its magnitude and direction. Such vectors are called _free vectors_ . Throughout this chapter, we will be dealing with free vectors only. 

**Example 1** Represent graphically a displacement of 40 km, 30° west of south. 

**Solution** The vector represents the required displacement (Fig 10.4). 

**Example 2** Classify the following measures as scalars and vectors. 

- (i) 5 seconds 

- (ii) 1000 cm<sup>3</sup> 



<!-- Start of picture text -->
Fig 10.4<br><!-- End of picture text -->

Reprint 2026-27 

342 

MATHEMATICS 

(iii) 10 Newton (iv) 30 km/hr 

(v) 10 g/cm<sup>3</sup> 

(vi) 20 m/s towards north 

#### **Solution** 

(i) Time-scalar (ii) Volume-scalar (iv) Speed-scalar (v) Density-scalar 

(iii) Force-vector 

(vi) Velocity-vector 

**Example 3** In Fig 10.5, which of the vectors are: 

(i) Collinear (ii) Equal 



<!-- Start of picture text -->
(iii) Coinitial<br><!-- End of picture text -->

#### **Solution** 

(i) Collinear vectors : . 

(ii) Equal vectors : 

(iii) Coinitial vectors : 



<!-- Start of picture text -->
Fig 10.5<br><!-- End of picture text -->

### **<mark>EXERCISE 10.1</mark>** 

**1.** Represent graphically a displacement of 40 km, 30° east of north. 

**2.** Classify the following measures as scalars and vectors. 

(i) 10 kg (ii) 2 meters north-west (iii) 40° 

(iv) 40 watt (v) 10<sup>–19</sup> coulomb (vi) 20 m/s<sup>2</sup> 

**3.** Classify the following as scalar and vector quantities. 

(i) time period (ii) distance 

(iii) force 

(iv) velocity (v) work done 

**4.** In Fig 10.6 (a square),  identify the following vectors. 

(i) Coinitial (ii) Equal 

(iii) Collinear but not equal 

**5.** Answer the following as true or false. 

(i) and – are collinear. 

- (ii) Two collinear vectors are always equal in magnitude. 



<!-- Start of picture text -->
Fig 10.6<br><!-- End of picture text -->

(iii) Two vectors having same magnitude are collinear. 

- (iv) Two collinear vectors having the same magnitude are equal. 

Reprint 2026-27 

VECTOR ALGEBRA 

343 

### **10.4  Addition of Vectors** 

A vector simply means the displacement from a point A to the point B. Now consider a situation that a girl moves from A to B and then from B to C (Fig 10.7). The net displacement made by the girl from point A to the point C, is given by the vector and expressed as 

**Fig 10.7** 

= 

This is known as the _triangle law of vector addition._ 

In general, if we have two vectors and (Fig 10.8 (i)), then to add them, they are positioned so that the initial point of one coincides with the terminal point of the other (Fig 10.8(ii)). 



<!-- Start of picture text -->
C C<br>b<br>b b<br>a<br>A B A B<br>a a<br>–b<br>(i) (ii) (iii)<br>C ’<br>Fig 10.8<br>a<br>– b<br>b<br>+<br>a<br><!-- End of picture text -->

For example, in Fig 10.8 (ii), we have shifted vector without changing its magnitude and direction, so that it’s initial point coincides with the terminal point of . Then, the vector _+_ , represented by the third side AC of the triangle ABC, gives us the sum (or resultant) of the vectors and i.e., in triangle ABC (Fig 10.8 (ii)), we have 

= Now again, since , from the above equation, we have 

This means that when the sides of a triangle are taken in order, it leads to zero resultant as the initial and terminal points get coincided (Fig 10.8(iii)). 

Reprint 2026-27 

344 MATHEMATICS 

Now, construct a vector so that its magnitude is same as the vector , but the direction opposite to that of it (Fig 10.8 (iii)), i.e., 

= 

Then, on applying triangle law from the Fig 10.8 (iii), we have 

= 

The vector is said to represent the _difference of ._ 

Now, consider a boat in a river going from one bank of the river to the other in a direction perpendicular to the flow of the river. Then, it is acted upon by two velocity vectors–one is the velocity imparted to the boat by its engine and other one is the velocity of the flow of river water. Under the simultaneous influence of these two velocities, the boat in actual starts travelling with a different velocity. To have a precise idea about the effective speed and direction (i.e., the resultant velocity) of the boat, we have the following law of vector addition. 

If we havetwo vectors represented by the two adjacent sides of a parallelogram in magnitude and direction (Fig 10.9), then their sum is represented in magnitude and direction by the diagonal of the parallelogram through their common point. This is known as the _parallelogram law of vector addition._ 

**Fig 10.9** 





which is parallelogram law. Thus, we may say that the two laws of vector addition are equivalent to each other. 

#### **Properties of vector addition** 

**Property 1** For any two vectors , 

= (Commutative property) 

Reprint 2026-27 

VECTOR ALGEBRA 345 

**Proof** Consider the parallelogram ABCD (Fig 10.10). Let then using the triangle law, from triangle ABC, we have 

Now, since the opposite sides of a parallelogram are equal and parallel, from Fig 10.10, we have, and . Again using triangle law, from triangle ADC, we have 



**Fig 10.10** 

Hence = **Property 2** For any three vectors _a_ , _b_ and _c_ 

= **Proof** Let the vectors be represented by shown in Fig 10.11(i) and (ii). 

(Associative property) , respectively, as 

#### **Fig 10.11** 

Then = 

and = So = 

Reprint 2026-27 

346 MATHEMATICS 

and = Hence = 

**_Remark_** The associative property of vector addition enables us to write the sum of three vectors without using brackets. 

> Note that for any vector _a_ , we have 

= 

Here, the zero vector is called the _additive identity_ for the vector addition. 

### **10.5  Multiplication of a Vector by a Scalar** 

Let be a given vector and λ a scalar. Then the product of the vector by the scalar λ, denoted as λ , is called the multiplication of vector by the scalar λ. Note that, λ is also a vector, collinear to the vector . The vector λ has the direction same (or opposite) to that of vector according as the value of λ is positive (or negative). Also, the magnitude of vector λ is | λ | times the magnitude of the vector , i.e., 

| λ | = | λ || | 

A geometric visualisation of multiplication of a vector by a scalar is given in Fig 10.12. 



<!-- Start of picture text -->
Fig 10.12<br>a a<br>2<br>1<br>2<br>a<br>a 1<br>2<br>a<br>–2<br><!-- End of picture text -->

When λ = –1, then λ = – , which is a vector having magnitude equal to the magnitude of and direction opposite to that of the direction of . The vector – is called the _negative_ (or _additive inverse_ ) _of vector_ and we always have 

+ (– ) = (– ) + = 





Reprint 2026-27 

VECTOR ALGEBRA 

347 

So, λ _represents the unit vector in the direction of_ . We write it as 



<mark>�</mark><sup>**<mark>Note</mark>**For any scalar</sup><sup>_k_,</sup> � � _k_ 0 = 0. 

#### **10.5.1** **_Components of a vector_** 

Let us take the points A(1, 0, 0), B(0, 1, 0) and C(0, 0, 1) on the _x_ -axis, _y_ -axis and _z_ -axis, respectively. Then, clearly 



The vectors , each having magnitude 1, are called _unit vectors along the axes_ OX, OY and OZ, respectively, and denoted by _i_ ˆ,   and  ˆ _j k_ ˆ , respectively (Fig 10.13). 

**Fig 10.13** 

Now, consider the position vector of a point P( _x_ , _y_ , _z_ ) as in Fig 10.14. Let P1 be the foot of the perpendicular from P on the plane XOY. 

**Fig 10.14** 

We, thus, see that P1 P is parallel to _z_ -axis. As _i_ ˆ, and ˆ _j k_ ˆ are the unit vectors along the _x_ , _y_ and _z_ -axes, respectively, and by the definition of the coordinates of P, we have . Similarly, and . 

Reprint 2026-27 

348 MATHEMATICS 

Therefore, it follows that = 

and = 

Hence, the position vector of P with reference to O is given by 

= 

This form of any vector is called its _component form._ Here, _x_ , _y_ and _z_ are called as the _scalar components_ of , and _xi_ ˆ, _yj_ ˆ  and _zk_ ˆ are called the _vector components_ of  along the respective axes. Sometimes _x_ , _y_ and _z_ are also termed as _rectangular components_ . 

ˆ ˆ ˆ The length of any vector  = _xi_ + _yj_ + _zk_ , is readily determined by applying the Pythagoras theorem twice. We note that in the right angle triangle OQP1 (Fig 10.14) 



and in the right angle triangle OP1P, we have 

= ˆ ˆ Hence, the length of any vector   == _xi_ + _yj_ ˆ+ _zk_ is given by 



If are any two vectors given in the component form _a i_ 1ˆ + _a_ 2 ˆ+ _j a_ 3 _k_<sup>ˆ</sup> and ˆ ˆ _b i_ 1 + _b_ 2 _j_ + _b_ 3 _k_<sup>ˆ</sup> , respectively, then 

(i) the sum (or resultant) of the vectors is given by 

ˆ ˆ = ( _a_ 1 + _b_ 1) _i_ + ( _a_ 2 + _b_ 2 ) _j_ + ( _a_ 3 + _b_ 3 ) _k_<sup>ˆ</sup> 

(ii) the difference of the vector is given by 



_a_ 1 = _b_ 1, _a_ 2 = _b_ 2   and _a_ 3 = _b_ 3 

(iv) the multiplication of vector by any scalar λ is given by 

ˆ ˆ λ = (λ _a_ 1) _i_ + (λ _a_ 2 ) _j_ + (λ _a_ 3 ) _k_<sup>ˆ</sup> 

Reprint 2026-27 

VECTOR ALGEBRA 349 

The addition of vectors and the multiplication of a vector by a scalar together give the following distributive laws: 

- Let be any two vectors, and _k_ and _m_ be any scalars. Then 

- (i) 

- (ii) 

- (iii) 



#### **_Remarks_** 

- (i) One may observe that whatever be the value of λ, the vector λ is always collinear to the vector . In fact, two vectors are collinear if and only if there exists a nonzero scalar λ such that . If the vectors are given ˆ ˆ 

- in the component form, i.e. = _a i_ 1 + _a_ 2 _j_ + _a_ 3 _k_<sup>ˆ</sup> and , then the two vectors are collinear if and only if 



ˆ ˆ (ii) If = _a i_ 1 + _a_ 2 _j_ + _a_ 3 _k_<sup>ˆ</sup> , then _a_ 1, _a_ 2, _a_ 3 are also called direction ratios of . 

ˆ ˆ ˆ (iii) In case if it is given that _l_ , _m_ , _n_ are direction cosines of a vector, then _li_ + _mj_ + _nk_ 

ˆ ˆ ˆ = (cos α) _i_ + (cosβ) _j_ + (cos γ) _k_ is the unit vector in the direction of that vector, where α, β and γ are the angles which the vector makes with _x_ , _y_ and _z_ axes respectively. 

**Example 4** Find the values of _x_ , _y_ and _z_ so that the vectors and are equal. 

**Solution** Note that two vectors are equal if and only if their corresponding components are equal. Thus, the given vectors will be equal if and only if _x_ = 2, _y_ = 2, _z_ = 1 

Reprint 2026-27 

350 MATHEMATICS 

**Example 5** Let and . Is ? Are the vectors equal? 

**Solution** We have and 

So, . But, the two vectors are not equal since their corresponding components are distinct. 

**Example 6** Find unit vector in the direction of vector **Solution** The unit vector in the direction of a vector is given by 

. 

Now 



Therefore 



**Example 7** Find a vector in the direction of vector that has magnitude 7 units. 

**Solution** The unit vector in the direction of the given vector is 



Therefore, the vector having magnitude equal to 7 and in the direction of is 



**Example 8** Find the unit vector in the direction of the sum of the vectors, and . 

**Solution** The sum of the given vectors is 

and 



Reprint 2026-27 

351 

VECTOR ALGEBRA 

Thus, the required unit vector is 



**Example 9** Write the direction ratio’s of the vector and hence calculate its direction cosines. 

**Solution** Note that the direction ratio’s _a_ , _b_ , _c_ of a vector are just the respective components _x_ , _y_ and _z_ of the vector. So, for the given vector, we have _a_ = 1, _b_ = 1 and _c_ = –2. Further, if _l_ , _m_ and _n_ are the direction cosines of the given vector, then 



#### **10.5.2** **_Vector joining two points_** 

If P1( _x_ 1, _y_ 1, _z_ 1) and P2( _x_ 2, _y_ 2, _z_ 2) are any two points, then the vector joining P1 and P2 is the vector (Fig 10.15). 

Joining the points P1 and P2 with the origin O, and applying triangle law, from the triangle OP1P2, we have 



Using the properties of vector addition, the above equation becomes **Fig 10.15** 



i.e. 



The magnitude of vector is given by 



Reprint 2026-27 

###### 352 MATHEMATICS 

**Example 10** Find the vector joining the points P(2, 3, 0) and Q(– 1, – 2, – 4) directed from P to Q. 

**Solution** Since the vector is to be directed from P to Q, clearly P is the initial point and Q is the terminal point. So, the required vector joining P and Q is the vector , given by 

i.e. 



#### **10.5.3** **_Section formula_** 

Let P and Q be two points represented by the position vectors with respect to the origin O. Then the line segment joining the points P and Q may be divided by a third point, say R, in two ways – internally (Fig 10.16) and externally (Fig 10.17). Here, we intend to find the position vector for the point R with respect to the origin O. We take the two cases one by one. 

, respectively, 

**Case I** When R divides PQ internally (Fig 10.16). If R divides such that = , 

##### **Fig 10.16** 

where _m_ and _n_ are positive scalars, we say that the point R divides internally in the ratio of _m_ : _n_ . Now  from triangles ORQ and OPR, we have 





Hence, the position vector of the point R which divides P and Q internally in the ratio of _m_ : _n_ is given by 



Reprint 2026-27 

VECTOR ALGEBRA 353 

**Case II** When R divides PQ externally (Fig 10.17). We leave it to the reader as an exercise to verify that the position vector of the point R which divides the line segment PQ externally in the ratio 



#### = **Fig 10.17** 

**_Remark_** If R is the midpoint of PQ , then _m_ = _n_ . And therefore, from Case I, the midpoint R of , will have its position vector as 



**Example 11** Consider two points P and Q with position vectors and . Find the position vector of a point R which divides the line joining P and Q in the ratio 2:1, (i) internally, and (ii) externally. 

#### **Solution** 

- (i) The position vector of the point R dividing the join of P and Q internally in the ratio 2:1 is 



- (ii) The position vector of the point R dividing the join of P and Q externally in the ratio 2:1 is 



ˆ ˆ ˆ ˆ ˆ ˆ ˆ ˆ **Example 12** Show that the points A(2 _i_ − _j_ + _k_ ), B( _i_ − 3 _j_ − 5 _k_ ), C(3 _i_ − 4 _j_ − 4 _k_ ) are the vertices of a right angled triangle. 

#### **Solution** We have 



Reprint 2026-27 

354 MATHEMATICS 

Further, note that 

= 

Hence, the triangle is a right angled triangle. 

### **<mark>EXERCISE 10.2</mark>** 

**1.** Compute the magnitude of the following vectors: 



**2.** Write two different vectors having same magnitude. 

**3.** Write two different vectors having same direction. 

**4.** Find the values of _x_ and _y_ so that the vectors 2 _i_<sup>ˆ</sup> + 3  and  ˆ _j xi_ ˆ + _yj_ ˆ are equal. **5.** Find the scalar and vector components of the vector with initial point (2, 1) and terminal point (– 5, 7). ˆ ˆ ˆ ˆ ˆ ˆ ˆ ˆ ˆ 

**6.** Find the sum of the vectors = _i_ − 2 _j_ + _k_ , = −2 _i_ + 4 _j_ + 5 _k_ and   = _i_ − 6 – 7 _j k_ . ˆ ˆ ˆ 

**7.** Find the unit vector in the direction of the vector = _i_ + _j_ + 2 _k_ . 

**8.** Find the unit vector in the direction of vector , where P and Q are the points (1, 2, 3) and (4, 5, 6), respectively. 

- ˆ ˆ ˆ ˆ ˆ ˆ 

- **9.** For given vectors, = 2 _i_ − _j_ + 2 _k_ and = −+ _i j_ − _k_ , find the unit vector in the direction of the vector . 

- ˆ ˆ ˆ 

- **10.** Find a vector  in the direction of vector 5 _i_ − _j_ + 2 _k_ which has magnitude 8 units. ˆ ˆ ˆ ˆ ˆ ˆ 

- **11.** Show that the vectors 2 _i_ − 3 _j_ + 4  and _k_ − 4 _i_ + 6 _j_ − 8 _k_ are collinear. ˆ ˆ ˆ 

- **12.** Find the direction cosines of the vector _i_ + 2 _j_ + 3 _k_ . 

**13.** Find the direction cosines of the vector joining the points A (1, 2, –3) and B (–1, –2, 1), directed from A to B. 

**14.** Show that the vector _i_ ˆ + ˆ _j_ + _k_ ˆ is equally inclined to the axes OX, OY and OZ. **15.** Find the position vector of a point R which divides the line joining two points  P ˆ ˆ ˆ ˆ ˆ ˆ 

and Q whose position vectors are _i_ + 2 _j_ − _k_ and – _i_ + _j_ + _k_ respectively, in the ratio 2 : 1 

   - (i) internally (ii) externally 

Reprint 2026-27 

VECTOR ALGEBRA 355 

**16.** Find the position vector of the mid point of the vector joining the points  P(2, 3, 4) and Q(4, 1, –2). 

- ˆ ˆ ˆ 

- **17.** Show that the points A, B and C with position vectors, = 3 _i_ − 4 _j_ − 4 _k_ , ˆ ˆ ˆ ˆ ˆ ˆ 

- = 2 _i_ − _j_ + _k_ and  = _i_ − 3 _j_ − 5 _k_ , respectively form the vertices of a right angled 

- triangle. 

**18.** In triangle ABC (Fig 10.18), which of the following is not true: 

   - (A) 

   - (B) 

   - (C) 

   - (D) 

##### **Fig 10.18** 

**19.** If are two collinear vectors, then which of the following are incorrect: 

(A) 

- (B) 

(C) the respective components of are not proportional 

(D) both the vectors have same direction, but different magnitudes. 

### **10.6  Product of Two Vectors** 

So far we have studied about addition and subtraction of vectors. An other algebraic operation which we intend to discuss regarding vectors is their product. We may recall that product of two numbers is a number, product of two matrices is again a matrix. But in case of functions, we may multiply them in two ways, namely, multiplication of two functions pointwise and composition of two functions. Similarly, multiplication of two vectors is also defined in two ways, namely, scalar (or dot) product where the result is a scalar, and vector (or cross) product where the result is a vector. Based upon these two types of products for vectors, they have found various applications in geometry, mechanics and engineering. In this section, we will discuss these two types of products. 

#### **10.6.1** **_Scalar (or dot) product of two vectors_** 

**Definition 2** The scalar product of two nonzero vectors , denoted by , is 

Reprint 2026-27 

356 MATHEMATICS 

defined as = where, θ is the angle between (Fig 10.19). If either then θ is not defined, and in this case, we **Fig 10.19** define 

#### **Observations** 

1. is a real number. 

2. Let be two nonzero vectors, then if and only if are perpendicular to each other. i.e. 



5. In view of the Observations 2 and 3, for mutually perpendicular unit vectors _i_ ˆ, ˆ _j_ and _k_ ˆ, we have 



6. The angle between two nonzero vectors is given by 



7. The scalar product is commutative. i.e. 



#### **Two important properties of scalar product** 

**Property 1** (Distributivity of scalar product over addition) Let be any three vectors, then 

Reprint 2026-27 

357 

VECTOR ALGEBRA 

**Property 2** Let be any two vectors, and l be any scalar. Then 

If two vectors are given in component form as _a i_ 1ˆ + _a_ 2 ˆ _j_ + _a_ 3 _k_<sup>ˆ</sup> and ˆ ˆ _b i_ 1 + _b_ 2 _j_ + _b_ 3 _k_<sup>ˆ</sup> , then their scalar product is given as 

Thus 



**10.6.2** **_Projection of a vector on a line_** Suppose a vector makes an angle θ with a given directed line _l_ (say), in the _anticlockwise direction_ (Fig 10.20). Then the projection of on _l_ is a vector (say) with magnitude , and the direction of being the same (or opposite) to that of the line _l_ , depending upon whether cos θ is positive or negative. The vector 



<!-- Start of picture text -->
B<br>B<br>θ<br>θ l l<br>A C C A<br>p p<br>(0�<����<�90�)0 θ 0 (90�<����<�180�)0 θ 0<br>(i) (ii)<br>θ θ<br>C p l p C l<br>A<br>A<br>B B<br>(180�<����<�270�)0 θ 0 (270�<����<�360�)0 θ 0<br>(iv)<br>(iii)<br>a<br>a<br>a<br>a<br><!-- End of picture text -->

**Fig 10.20** 

Reprint 2026-27 

358 MATHEMATICS 

is called the _projection vector_ , and its magnitude | | is simply called as the _projection_ of the vector on the directed line _l_ . 

For example, in each of the following figures (Fig 10.20(i) to (iv)), projection vector of along the line _l_ is vector . 

#### **Observations** 

1. If<sup>_p_ˆ</sup> is the unit vector along a line _l_ , then the projection of a vector on the line ˆ 

_l_ is given by ⋅ _p_ . 

2. Projection of a vector on other vector _b_<sup>�, is given by</sup> 



3. If  θ = 0, then the projection vector of will be itself and if θ = π, then the projection vector of will be . 



ˆ ˆ **_Remark_** If α, β and γ are the direction angles of vector = _a i_ 1 + _a_ 2 _j_ + _a_ 3 _k_<sup>ˆ</sup> , then its direction cosines may be given as 

Also, note that are respectively the projections of along OX, OY and OZ. i.e., the scalar components _a_ 1, _a_ 2 and _a_ 3 of the vector , are precisely the projections of along _x_ -axis, _y_ -axis and _z_ -axis, respectively. Further, if is a unit vector, then it may be expressed in terms of its direction cosines as ˆ ˆ ˆ = cos α _i_ + cosβ _j_ + cos γ _k_ 

**Example 13** Find the angle between two vectors with magnitudes 1 and 2 respectively and  when =1. 

**Solution** Given . We have 

Reprint 2026-27 

359 

VECTOR ALGEBRA 

**Example 14** Find angle ‘θ’ between the vectors . **Solution** The angle θ between two vectors is given by 



hence the required angle is 



**Example 15** If , then show that the vectors are perpendicular. 

**Solution** We know that two nonzero vectors are perpendicular if their scalar product is zero. 



Hence are perpendicular vectors. ˆ ˆ ˆ **Example 16** Find the projection of the vector = 2 _i_ + 3 _j_ + 2 _k_ on the vector 

ˆ ˆ ˆ = _i_ + 2 _j_ + _k_ . 

**Solution** The projection of vector on  the vector _b_ �<sup>is given by</sup> 



**Example 17** Find , if two vectors are such that and . 

**Solution** We have 



Reprint 2026-27 

360 MATHEMATICS 

Therefore 



**Example 18** If is a unit vector and , then find . **Solution** Since is a unit vector, . Also, 

or = 8 

or 

Therefore = 3 (as magnitude of a vector is non negative). 

**Example 19** For any two vectors , we always have (CauchySchwartz inequality). � � � � **Solution** The inequality holds trivially when either _a_ = 0  or _b_ = 0. Actually, in such a situation we have . So, let us assume that . Then, we have 



Therefore 

**Example 20** For any two vectors , we always have (triangle inequality). 

**Solution** The inequality holds trivially in case either (How?). So, let . Then, 



<!-- Start of picture text -->
C<br>A<br>B<br>a<br>b<br>+ b<br>a<br><!-- End of picture text -->

**Fig 10.21** 



= (scalar product is commutative) ≤ (since _x_ ≤ | _x_ | ∀∈ _x_ **R** ) ≤ (from Example 19) = 

Reprint 2026-27 

361 

VECTOR ALGEBRA 

Hence 

**_Remark_** If the equality holds in triangle inequality (in the above Example 20), i.e. 



then = 

showing that the points A, B and C are collinear. 

ˆ ˆ ˆ ˆ ˆ ˆ ˆ ˆ **Example 21** Show that the points A(−2 _i_ + 3 _j_ + 5 _k_ ), B( _i_ + 2 _j_ + 3 _k_ ) and C(7 _i_ − _k_ ) are collinear. 

**Solution** We have 



Therefore 

Hence the points A, B and C are collinear. 

<mark>�</mark><sup>**<mark>Note</mark>**In Example 21, one may note that although</sup> but the points A, B and C do not form the vertices of a triangle. 

### **<mark>EXERCISE 10.3</mark>** 

**1.** Find the angle between two vectors with magnitudes 3  and 2 , respectively having . 

**2.** Find the angle between the vectors and ˆ ˆ 

**3.** Find the projection of the vector _i_<sup>ˆ</sup> − _j_ on the vector _i_<sup>ˆ</sup> + _j_ . ˆ ˆ ˆ ˆ ˆ ˆ _i_ − 2 _j_ +3 _k_ 3 _i_ − 2 _j_ + _k_ 

- ˆ ˆ ˆ ˆ ˆ ˆ 

- **4.** Find the projection of the vector _i_ + 3 _j_ + 7 _k_ on the vector 7 _i_ − _j_ + 8 _k_ . 

**5.** Show that each of the given three vectors is a unit vector: 



Also, show that they are mutually perpendicular to each other. 

Reprint 2026-27 

362 MATHEMATICS 

**6.** Find , if . 

**7.** Evaluate the product . 

**8.** Find the magnitude of two vectors , having the same magnitude and such 1 

that the angle between them is 60<sup>o</sup> and their scalar product is . 2 

**9.** Find , if for a unit vector , . 

**10.** If are such that is perpendicular to , then find the value of λ. 

**11.** Show that is perpendicular to , for any two nonzero vectors . 

**12.** If , then what can be concluded about the vector ? 

**13.** If are unit vectors such that , find the value of 

      - . 

**14.** If either vector . But the converse need not be true. Justify your answer with an example. 

**15.** If the vertices A, B, C of a triangle ABC are (1, 2, 3), (–1, 0, 0), (0, 1, 2), respectively, then find ∠ABC. [∠ABC is the angle between the vectors and ]. 

**16.** Show that the points A(1, 2, 7), B(2, 6, 3) and C(3, 10, –1) are collinear. 

- ˆ ˆ ˆ ˆ ˆ ˆ ˆ ˆ ˆ 

- **17.** Show that the vectors 2 _i_ − _j_ + _k_ , _i_ − 3 _j_ − 5 _k_ and 3 _i_ − 4 _j_ − 4 _k_ form the vertices of a right angled triangle. 

**18.** If is a nonzero vector of magnitude ‘ _a_ ’ and λ a nonzero scalar, then λ is unit vector if 

   - (A) λ = 1 (B) λ = – 1 (C) _a_ = | λ | (D) _a_ = 1/| λ | 

**10.6.3** **_Vector (or cross) product of two vectors_** 

In Section 10.2, we have discussed on the three dimensional right handed rectangular coordinate system. In this system, when the positive _x_ -axis is rotated counterclockwise 

Reprint 2026-27 

VECTOR ALGEBRA 363 

into the positive _y_ -axis, a right handed (standard) screw would advance in the direction of the positive _z_ -axis (Fig 10.22(i)). 

In a right handed coordinate system, the thumb of the right hand points in the direction of the positive _z_ -axis when the fingers are curled in the direction away from the positive _x_ -axis toward the positive _y_ -axis (Fig 10.22(ii)). 





**Fig 10.22 (i), (ii)** 

**Definition 3** The vector product of two nonzero vectors , is denoted by and defined as 



where, θ is the angle between , 0 ≤θ ≤π and _n_<sup>ˆ</sup> is a 

unit vector perpendicular to both , such that 

form a right handed system (Fig 10.23). i.e., the right handed system rotated from moves in the direction of _n_ ˆ . 

**Fig 10.23** 

If either , then θ is not defined and in this case, we define . 

#### **Observations** 

1. is a vector. 

2. Let be two nonzero vectors. Then if and only if are parallel (or collinear) to each other, i.e., 

= 

Reprint 2026-27 

364 MATHEMATICS 

In particular, and , since in the first situation, θ = 0 and in the second one, θ = π, making the value of sin θ to be 0. 

- π 

- 3. If θ = then . 2 

4. In view of the Observations 2 and 3, for mutually perpendicular 

> unit vectors _i_ ˆ, ˆ _j_ and _k_ ˆ<sup>(Fig 10.24), we have</sup> 







5. In terms of vector product, the angle between two vectors given as 

may be 

sin θ = 

6. It is always true that the vector product is not commutative, as = . Indeed, , where form a right handed system, i.e., θ is traversed from , Fig 10.25 (i). While, , where form a right handed system i.e. θ is traversed from , 

Fig 10.25(ii). 

**Fig 10.25 (i), (ii)** 

Thus, if we assume to lie in the plane of the paper, then _n_ ˆ and _n_ ˆ1 both ˆ will be perpendicular to the plane of the paper. But, _n_ being directed above the ˆ paper while<sup>_n_ˆ</sup> 1<sup>directed below the paper. i.e.</sup> _n_<sup>ˆ</sup> 1 = − _n_ . 

Reprint 2026-27 

365 

VECTOR ALGEBRA 

Hence = 

= 

7. In view of the Observations 4 and 6, we have 



8. If represent the adjacent sides of a triangle then its area is given as 

. 

By definition of the area of a triangle, we have from Fig 10.26, 

1 Area of triangle ABC = AB ⋅ CD. 2 But (as given), and CD = sin θ. 

**Fig 10.26** 

Thus,  Area of triangle ABC = 

9. If represent the adjacent sides of a  parallelogram, then its area is given 

by . 

From Fig 10.27, we have 

Area of parallelogram ABCD = AB. DE. 

But (as given), and . Thus, 

**Fig 10.27** 

Area of parallelogram ABCD = 

We now state two important properties of vector product. 

**Property 3** (Distributivity of vector product over addition): If are any three vectors and λ be a scalar, then 

(i) 

(ii) 

Reprint 2026-27 

366 MATHEMATICS 

ˆ ˆ Let be two vectors given in component form as _a i_ 1 + _a_ 2 _j_ + _a_ 3 _k_<sup>ˆ</sup> and ˆ ˆ _b i_ 1 + _b_ 2 _j_ + _b_ 3 _k_<sup>ˆ</sup> , respectively. Then their cross product may be given by 



#### **Explanation** We have 



**Example 22** Find **Solution** We have 

_i_ ˆ ˆ _j k_ ˆ = 2 1 3 3 5 −2 ˆ ˆ ˆ ˆ ˆ ˆ = _i_ (−−2 15) −−( 4 − 9) _j_ + (10 – 3) _k_ = −17 _i_ +13 _j_ + 7 _k_ 



Reprint 2026-27 

367 

VECTOR ALGEBRA 

**Example 23** Find a unit vector perpendicular to each of the vectors and 

where . 

**Solution** We have 

� � � � A vector which is perpendicular to both _a_ + _b_ and _a_ − _b_<sup>is given by</sup> 



Now = 4 +16 + 4 = 24 = 2 6 Therefore, the required unit vector is 





**Example 24** Find the area of a triangle having the points A(1, 1, 1), B(1, 2, 3) and C(2, 3, 1) as its vertices. 

**Solution** We have . The area of the given triangle 

is . 

Now, 



Therefore = 16 + 4 +1 = 21 

1 Thus, the required area is 21 2 

Reprint 2026-27 

368 MATHEMATICS 

**Example 25** Find the area of a parallelogram whose adjacent sides are given by the vectors **Solution** The area of a parallelogram with as its adjacent sides is given by . 

#### Now 

#### Therefore 



and hence, the required area is 42 . 

### **<mark>EXERCISE 10.4</mark>** 

**1.** Find 



**2.** Find a unit vector perpendicular to each of the vector , where 

. 





**4.** Show that 

**5.** Find λ and µ if . 

**6.** Given that and . What can you conclude about the vectors 

   - ? 

- ˆ ˆ ˆ ˆ ˆ ˆ 

- **7.** Let the vectors be given as _a i_ 1 + _a_ 2 _j_ + _a_ 3 _k_ , _b i_ 1 + _b_ 2 _j_ + _b k_ 3 , ˆ ˆ 

- _c i_ 1 + _c_ 2 _j_ + _c_ 3 _k_<sup>ˆ</sup> . Then show that . 

**8.** If either then . Is the converse true? Justify your answer with an example. 

**9.** Find the area of the triangle with vertices A(1, 1, 2), B(2, 3, 5) and C(1, 5, 5). 

Reprint 2026-27 

VECTOR ALGEBRA 369 

**10.** Find the area of the parallelogram whose adjacent sides are determined by the vectors and . 

**11.** Let the vectors be such that , then is a unit 

vector, if the angle between is (A) π/6 (B) π/4 (C) π/3 (D) π/2 



**_Miscellaneous Examples_** 

**Example 26** Write all the unit vectors in XY-plane. 

**Solution** Let be a unit vector in XY-plane (Fig 10.28). Then, from the figure, we have _x_ = cos θ and _y_ = sin θ (since | | = 1). So, we may write the vector  as ˆ ˆ = cosθ _i_ + sin θ _j_ ... (1) 



**Fig 10.28** 

Also, as θ varies from 0 to 2π, the point P (Fig 10.28) traces the circle _x_<sup>2</sup> + _y_<sup>2</sup> = 1 counterclockwise, and this covers all possible directions. So, (1) gives every unit vector in the XY-plane. 

Reprint 2026-27 

370 MATHEMATICS 

ˆ ˆ ˆ ˆ ˆ ˆ ˆ ˆ ˆ ˆ ˆ **Example 27** If _i_ + _j_ + _k_ , 2 _i_ + 5 _j_ , 3 _i_ + 2 _j_ − 3  and _k i_ − 6 _j_ − _k_ are the position vectors of points A, B, C and D respectively, then find the angle between and . Deduce that and are collinear. 

**Solution** Note that if θ is the angle between AB and CD, then θ is also the angle between and . 



Since 0 ≤ θ ≤ π, it follows that θ = π. This shows that and are collinear. **Alternatively** , which implies that and are collinear vectors. 

**Example 28** Let be three vectors such that and each one of them being perpendicular to the sum of the other two, find . 

**Solution** Given 

Now 



Reprint 2026-27 

VECTOR ALGEBRA 

371 

**Example 29** Three vectors satisfy the condition . Evaluate the quantity . **Solution** Since , we have 



Therefore 

Again, 



or ... (2) 

Similarly 



Adding (1), (2) and (3), we have 



**Example 30** If with reference to the right handed system of mutually perpendicular unit vectors , then express in the form is parallel to is perpendicular to **Solution** Let is a scalar, i.e., . 



Now 

or 

Therefore 



Reprint 2026-27 

372 MATHEMATICS 

### **_Miscellaneous Exercise on Chapter 10_** 

**1.** Write down a unit vector in XY-plane, making an angle of 30° with the positive direction of _x_ -axis. 

**2.** Find the scalar components and magnitude of the vector joining the points P( _x_ 1, _y_ 1, _z_ 1) and Q( _x_ 2, _y_ 2, _z_ 2). 

**3.** A girl walks 4 km towards west, then she walks 3 km in a direction 30° east of north and stops. Determine the girl’s displacement from her initial point of departure. 

**4.** If , then is it true that ? Justify your answer. 

- ˆ ˆ ˆ 

- **5.** Find the value of _x_ for which _x_ ( _i_ + _j_ + _k_ ) is a unit vector. 

**6.** Find a vector of magnitude 5 units, and parallel to the resultant of the vectors 



**7.** If , find a unit vector parallel to the vector . 

**8.** Show that the points A(1, – 2, – 8), B(5, 0, –2) and C(11, 3, 7) are collinear, and find the ratio in which B divides AC. 

**9.** Find the position vector of a point R which divides the line joining two points P and Q whose position vectors are externally in the ratio 1 : 2. Also, show that P is the mid point of the line segment RQ. 

- ˆ ˆ ˆ ˆ ˆ ˆ 

- **10.** The two adjacent sides of a parallelogram are 2 _i_ − 4 _j_ + 5 and _k i_ − 2 _j_ − 3 _k_ . Find the unit vector parallel to its diagonal. Also, find its area. 

**11.** Show that the direction cosines of a vector equally inclined to the axes OX, OY 



**12.** Let . Find a vector which is perpendicular to both and , and . 

**13.** The scalar product of the vector _i_ ˆ + ˆ _j_ + _k_ ˆ with a unit vector along the sum of ˆ ˆ ˆ ˆ ˆ ˆ 

vectors 2 _i_ + 4 _j_ − 5 _k_ and λ _i_ + 2 _j_ + 3 _k_ is equal to one. Find the value of λ. 

**14.** If are mutually perpendicular vectors of equal magnitudes, show that the vector is equally inclined to . 

Reprint 2026-27 

VECTOR ALGEBRA 

373 

**15.** Prove that , if and only if are perpendicular, given 

. 

Choose the correct answer in Exercises 16 to 19. 

**16.** If θ is the angle between two vectors , then only when 



**17.** Let be two unit vectors and θ is the angle between them. Then is a unit vector if 



**19.** If θ is the angle between any two vectors , then when θ is equal to 



### **_Summary_** 

- <sup>Position vector of a point P(</sup><sup>_x_,</sup><sup>_y_,</sup><sup>_z_) is given as</sup> , and its 

   - 2 2 2 

   - magnitude by _x_ + _y_ + _z_ . 

- <sup>The scalar components of a vector are its direction ratios, and represent its</sup> projections along the respective axes. 

- <sup>The magnitude (</sup><sup>_r_), direction ratios (</sup><sup>_a_,</sup><sup>_b_,</sup><sup>_c_) and direction cosines (</sup><sup>_l_,</sup><sup>_m_,</sup><sup>_n_) of</sup> any vector are related as: 



Reprint 2026-27 

374 MATHEMATICS 

- <sup>The vector sum of the three sides of a triangle taken in order is</sup> . 

- <sup>The vector sum of two coinitial vectors is given by the diagonal of the</sup> parallelogram whose adjacent sides are the given vectors. 

- <sup>The multiplication of a given vector by a scalar λ, changes the magnitude of</sup> the vector by the multiple | λ |, and keeps the direction same (or makes it opposite) according as the value of λ is positive (or negative). 

- <sup>For a given vector</sup> , the vector gives the unit vector in the direction 

   - of . 

- <sup>The position vector of a point R dividing a line segment joining the points</sup> P and Q whose position vectors are respectively, in the ratio _m_ : _n_ 

(i) internally, is given by . (ii) externally, is given by . 

- <sup>The scalar product of two given vectors</sup> having angle θ between them is defined as 



Also, when is given, the angle ‘θ’ between the vectors may be determined by 

cos θ = 

- <sup>If θ is the angle between two vectors</sup> , then their cross product is given as 

> where _n_ ˆ is a unit vector perpendicular to the plane containing . Such that form right handed system of coordinate axes. 

�<sup>If we have two vectors</sup> , given in component form as and λ any scalar, 

Reprint 2026-27 

375 

VECTOR ALGEBRA 



### **_Historical Note_** 

The word _vector_ has been derived from a Latin word _vectus_ , which means “to carry”. The germinal ideas of modern vector theory date from around 1800 when Caspar Wessel (1745-1818) and Jean Robert Argand (1768-1822) described that how a complex number _a + ib_ could be given a geometric interpretation with the help of a directed line segment in a coordinate plane. William Rowen Hamilton (1805-1865) an Irish mathematician was the first to use the term vector for a directed line segment in his book _Lectures on Quaternions_ (1853). Hamilton’s method of quaternions (an ordered set of four real numbers given as: 

ˆ ˆ ˆ ˆ ˆ ˆ _a_ + _bi_ + _cj_ + _dk_ , _i_ , _j_ , _k_ following certain algebraic rules) was a solution to the 

problem of multiplying vectors in three dimensional space. Though, we must mention here that in practice, the idea of vector concept and their addition was known much earlier ever since the time of Aristotle (384-322 B.C.), a Greek philosopher, and pupil of Plato (427-348 B.C.). That time it was supposed to be known that the combined action of two or more forces could be seen by adding them according to parallelogram law. The correct law for the composition of forces, that forces add vectorially, had been discovered in the case of perpendicular forces by Stevin-Simon (1548-1620). In 1586 A.D., he analysed the principle of geometric addition of forces in his treatise _DeBeghinselen der Weeghconst_ (“Principles of the Art of Weighing”), which caused a major breakthrough in the development of mechanics. But it took another 200 years for the general concept of vectors to form. 

In the 1880, Josaih Willard Gibbs (1839-1903), an American physicist and mathematician, and Oliver Heaviside (1850-1925), an English engineer, created what we now know as _vector analysis_ , essentially by separating the real ( _scalar_ ) 

Reprint 2026-27 

376 

MATHEMATICS 

part of quaternion from its imaginary ( _vector_ ) part. In 1881 and 1884, Gibbs printed a treatise entitled _Element of Vector Analysis_ . This book gave a systematic and concise account of vectors. However, much of the credit for demonstrating the applications of vectors is due to the D. Heaviside and P.G. Tait (1831-1901) who contributed significantly to this subject. 



<!-- Start of picture text -->
— —<br>�<br><!-- End of picture text -->

Reprint 2026-27 

